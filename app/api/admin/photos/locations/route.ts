import { NextResponse } from "next/server";
import { authorizeAdminRequest } from "@/lib/supabase/admin-request";
import { createSupabasePublicServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
	const auth = await authorizeAdminRequest(request);
	if (auth.response) return auth.response;

	const { data, error } = await createSupabasePublicServerClient()
		.from("photos")
		.select("location_name,location_slug")
		.order("location_name", { ascending: true });

	if (error || !data) {
		if (error) console.error("[admin/locations] query failed:", error.message);
		return NextResponse.json({ locations: [] as never[] });
	}

	const deduped = new Map<string, { name: string; slug: string }>();
	for (const item of data) {
		if (!item.location_name || !item.location_slug) continue;
		if (!deduped.has(item.location_slug)) {
			deduped.set(item.location_slug, {
				name: item.location_name,
				slug: item.location_slug,
			});
		}
	}

	return NextResponse.json({
		locations: [...deduped.values()],
	});
}
