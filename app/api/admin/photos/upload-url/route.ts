import { after, NextResponse } from "next/server";
import {
	createIncomingPath,
	sweepStaleIncoming,
} from "@/lib/photography-ingest";
import { authorizeAdminRequest } from "@/lib/supabase/admin-request";
import { getPhotosBucketName } from "@/lib/supabase/env";
import { createSupabaseServiceServerClient } from "@/lib/supabase/server";

/**
 * Step 1 of an admin upload: issues a one-off signed URL so the browser can PUT
 * the prepared image straight to Supabase Storage. The file never passes
 * through a Vercel function body, which is capped at ~4.5MB.
 *
 * The URL can only create a new object at a fresh `incoming/<uuid>.jpg` path;
 * it cannot overwrite one (`upsert: false`).
 */

export const runtime = "nodejs";

export async function POST(request: Request) {
	const auth = await authorizeAdminRequest(request);
	if (auth.response) return auth.response;

	const client = createSupabaseServiceServerClient();
	const { data, error } = await client.storage
		.from(getPhotosBucketName())
		.createSignedUploadUrl(createIncomingPath(), { upsert: false });

	if (error || !data) {
		console.error(
			"[admin/upload-url] signed URL failed:",
			error?.message ?? "no data",
		);
		return NextResponse.json(
			{ error: "Could not create upload URL", code: "upload_url_failed" },
			{ status: 500 },
		);
	}

	after(() =>
		sweepStaleIncoming(client).catch((sweepError) =>
			console.error("[admin/upload-url] incoming sweep failed:", sweepError),
		),
	);

	return NextResponse.json({ path: data.path, signedUrl: data.signedUrl });
}
