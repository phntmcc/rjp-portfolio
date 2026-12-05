import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { sweepStaleIncoming } from "@/lib/photography-ingest";
import { createSupabaseServiceServerClient } from "@/lib/supabase/server";

/**
 * Daily Vercel Cron job (see vercel.json): deletes `incoming/` uploads that
 * were never processed, so cleanup doesn't depend on the admin page being used.
 *
 * Vercel Cron sends `Authorization: Bearer <CRON_SECRET>`. With CRON_SECRET
 * unset every request is refused.
 */

export const runtime = "nodejs";

function digest(value: string) {
	return createHash("sha256").update(value).digest();
}

function isAuthorized(request: Request) {
	const secret = process.env.CRON_SECRET;
	if (!secret) {
		console.error("[cron/sweep-incoming] CRON_SECRET is not set; refusing");
		return false;
	}
	const header = request.headers.get("authorization") ?? "";
	// Hashing first gives equal-length buffers, as timingSafeEqual requires.
	return timingSafeEqual(digest(header), digest(`Bearer ${secret}`));
}

export async function GET(request: Request) {
	if (!isAuthorized(request)) {
		return NextResponse.json(
			{ error: "Unauthorized", code: "unauthorized" },
			{ status: 401 },
		);
	}

	try {
		const removed = await sweepStaleIncoming(
			createSupabaseServiceServerClient(),
		);
		return NextResponse.json({ ok: true, removed });
	} catch (error) {
		console.error("[cron/sweep-incoming] sweep failed:", error);
		return NextResponse.json(
			{ error: "Sweep failed", code: "sweep_failed" },
			{ status: 500 },
		);
	}
}
