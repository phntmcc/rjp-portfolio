import exifr from "exifr";
import { NextResponse } from "next/server";
import { revalidatePhotoPages } from "@/lib/photography";
import { MAX_UPLOAD_BYTES } from "@/lib/photography-constants";
import {
	EMPTY_PHOTO_EXIF,
	EXIFR_PARSE_OPTIONS,
	exifFromExifrRecord,
} from "@/lib/photography-exif";
import {
	ingestPhoto,
	PhotoSourceError,
	resolveLocation,
} from "@/lib/photography-ingest";
import { authorizeAdminRequest } from "@/lib/supabase/admin-request";
import { createSupabaseServiceServerClient } from "@/lib/supabase/server";

/**
 * Legacy single-request upload: the file travels in the request body, so on
 * Vercel it only works below the ~4.5MB function body cap. The admin page uses
 * the signed-upload flow (`upload-url` then `process`) instead; this stays for
 * scripted or small uploads.
 *
 * Error responses carry a generic `error` and a short `code`; details are
 * logged server-side only.
 */

export const runtime = "nodejs";
// Six AVIF encodes off a 2400px source run well past the default timeout.
export const maxDuration = 300;

const ACCEPTED_FILE_TYPES = new Set(["image/jpeg", "image/jpg"]);

function errorResponse(status: number, code: string, error: string) {
	return NextResponse.json({ error, code }, { status });
}

export async function POST(request: Request) {
	try {
		const auth = await authorizeAdminRequest(request);
		if (auth.response) return auth.response;

		const formData = await request.formData();
		const file = formData.get("file");
		if (!(file instanceof File)) {
			return errorResponse(400, "file_required", "A JPEG file is required");
		}

		if (!ACCEPTED_FILE_TYPES.has(file.type)) {
			return errorResponse(400, "unsupported_image", "Unsupported image");
		}

		if (file.size > MAX_UPLOAD_BYTES) {
			return errorResponse(400, "file_too_large", "File is too large");
		}

		const location = resolveLocation(
			formData.get("locationName"),
			formData.get("locationSlug"),
		);
		if ("error" in location) {
			return errorResponse(400, "invalid_location", location.error);
		}

		const source = Buffer.from(await file.arrayBuffer());
		const exif = await exifr
			.parse(source, EXIFR_PARSE_OPTIONS)
			.then(exifFromExifrRecord)
			.catch(() => EMPTY_PHOTO_EXIF);

		const result = await ingestPhoto({
			client: createSupabaseServiceServerClient(),
			source,
			exif,
			location,
		});

		revalidatePhotoPages();
		return NextResponse.json({ ok: true, ...result });
	} catch (error) {
		if (error instanceof PhotoSourceError) {
			console.error("[admin/upload] rejected source:", error.message);
			return errorResponse(400, "unsupported_image", "Unsupported image");
		}
		console.error("[admin/upload] upload failed:", error);
		return errorResponse(500, "upload_failed", "Upload failed");
	}
}
