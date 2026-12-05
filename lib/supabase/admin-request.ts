import "server-only";
import type { User } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { isAdminEmailAllowed } from "@/lib/supabase/admin-access";
import { createSupabasePublicServerClient } from "@/lib/supabase/server";

type AdminRequestAuth =
	| { user: User; response?: never }
	| { user?: never; response: NextResponse };

function readBearerToken(authHeader: string | null) {
	if (!authHeader?.startsWith("Bearer ")) return null;
	const token = authHeader.slice("Bearer ".length).trim();
	return token.length > 0 ? token : null;
}

/**
 * Verifies the Supabase access token in the `Authorization` header and checks
 * the user against the admin allowlist. Returns a ready 401 response otherwise,
 * coded `auth_missing` (no token) or `auth_denied` (bad token or not allowed).
 */
export async function authorizeAdminRequest(
	request: Request,
): Promise<AdminRequestAuth> {
	const token = readBearerToken(request.headers.get("authorization"));
	if (!token) {
		return {
			response: NextResponse.json(
				{ error: "Sign in required", code: "auth_missing" },
				{ status: 401 },
			),
		};
	}

	const {
		data: { user },
		error,
	} = await createSupabasePublicServerClient().auth.getUser(token);
	if (error || !user || !isAdminEmailAllowed(user.email)) {
		if (error) console.error("[admin-auth] token check failed:", error.message);
		return {
			response: NextResponse.json(
				{ error: "Unauthorized", code: "auth_denied" },
				{ status: 401 },
			),
		};
	}

	return { user };
}
