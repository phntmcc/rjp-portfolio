import { NextResponse } from "next/server";
import { revalidatePhotoPages } from "@/lib/photography";
import { MAX_UPLOAD_BYTES } from "@/lib/photography-constants";
import { sanitizePhotoExif } from "@/lib/photography-exif";
import {
	ingestPhoto,
	isIncomingPath,
	PhotoSourceError,
	resolveLocation,
} from "@/lib/photography-ingest";
import { authorizeAdminRequest } from "@/lib/supabase/admin-request";
import { getPhotosBucketName } from "@/lib/supabase/env";
import { createSupabaseServiceServerClient } from "@/lib/supabase/server";

/**
 * Step 2 of an admin upload: reads the image the browser PUT to `incoming/`,
 * runs the variant pipeline, inserts the row, then deletes the incoming object.
 * The request itself is a few hundred bytes of JSON. EXIF arrives from the
 * browser, read off the original camera file, and is re-validated here (GPS is
 * dropped).
 *
 * The object's size is checked from storage metadata before it is downloaded,
 * so an oversized file never reaches the function's memory.
 *
 * Failures that a retry could fix leave the incoming object in place so the
 * client can re-run this step without uploading again; stale objects are swept
 * by the upload-url route and the daily cron.
 *
 * Error responses carry a generic `error` and a short `code`; details are
 * logged server-side only.
 */

export const runtime = "nodejs";
// Six AVIF encodes off a 2400px source run well past the default timeout.
export const maxDuration = 300;

type ProcessBody = {
	incomingPath?: unknown;
	locationName?: unknown;
	locationSlug?: unknown;
	exif?: unknown;
};

function errorResponse(status: number, code: string, error: string) {
	return NextResponse.json({ error, code }, { status });
}

type Bucket = ReturnType<
	ReturnType<typeof createSupabaseServiceServerClient>["storage"]["from"]
>;

/**
 * The stored object's size in bytes from storage metadata, without
 * downloading it. Returns "missing" when the object doesn't exist.
 */
async function readObjectSize(
	bucket: Bucket,
	path: string,
): Promise<number | "missing"> {
	const { data: info, error: infoError } = await bucket.info(path);
	if (!infoError && typeof info?.size === "number") return info.size;

	// `info` can omit size on some storage versions; the folder listing
	// always carries it in `metadata.size`.
	const slash = path.lastIndexOf("/");
	const folder = path.slice(0, slash);
	const name = path.slice(slash + 1);
	const { data: listing, error: listError } = await bucket.list(folder, {
		search: name,
		limit: 10,
	});
	if (listError) {
		throw new Error(
			`Failed to stat upload: ${infoError?.message ?? listError.message}`,
		);
	}
	const entry = listing?.find((object) => object.name === name);
	if (!entry) return "missing";

	const size = Number(entry.metadata?.size);
	if (!Number.isFinite(size)) {
		throw new Error("Upload size is unavailable from storage metadata");
	}
	return size;
}

export async function POST(request: Request) {
	const auth = await authorizeAdminRequest(request);
	if (auth.response) return auth.response;

	const body = (await request.json().catch(() => null)) as ProcessBody | null;
	if (!body || typeof body !== "object") {
		return errorResponse(400, "invalid_body", "Invalid request");
	}

	if (!isIncomingPath(body.incomingPath)) {
		return errorResponse(400, "invalid_path", "Invalid request");
	}
	const incomingPath = body.incomingPath;

	const location = resolveLocation(body.locationName, body.locationSlug);
	if ("error" in location) {
		// Validation copy written for people, safe to return as is.
		return errorResponse(400, "invalid_location", location.error);
	}

	const client = createSupabaseServiceServerClient();
	const bucket = client.storage.from(getPhotosBucketName());
	const discardIncoming = () =>
		bucket.remove([incomingPath]).catch(() => undefined);
	const missingResponse = () =>
		errorResponse(404, "incoming_missing", "Uploaded file not found");
	const tooLargeResponse = () =>
		errorResponse(413, "file_too_large", "File is too large");

	try {
		const size = await readObjectSize(bucket, incomingPath);
		if (size === "missing") return missingResponse();
		if (size > MAX_UPLOAD_BYTES) {
			await discardIncoming();
			return tooLargeResponse();
		}

		const { data: blob, error: downloadError } =
			await bucket.download(incomingPath);
		if (downloadError || !blob) {
			const { data: exists } = await bucket
				.exists(incomingPath)
				.catch(() => ({ data: true }));
			if (!exists) return missingResponse();
			throw new Error(
				`Failed to read upload: ${downloadError?.message ?? "no data"}`,
			);
		}

		// The object could have been replaced between the stat and the read.
		if (blob.size > MAX_UPLOAD_BYTES) {
			await discardIncoming();
			return tooLargeResponse();
		}

		const result = await ingestPhoto({
			client,
			source: Buffer.from(await blob.arrayBuffer()),
			exif: sanitizePhotoExif(body.exif),
			location,
		});

		await discardIncoming();
		revalidatePhotoPages();
		return NextResponse.json({ ok: true, ...result });
	} catch (error) {
		if (error instanceof PhotoSourceError) {
			console.error("[admin/process] rejected source:", error.message);
			await discardIncoming();
			return errorResponse(415, "unsupported_image", "Unsupported image");
		}
		console.error("[admin/process] processing failed:", error);
		return errorResponse(500, "process_failed", "Processing failed");
	}
}
