/**
 * Environment values that are safe to reach the browser. Server-only secrets
 * (the service-role key, the server admin allowlist) live in `server-env.ts`,
 * which cannot be imported from client code.
 */

function getRequiredPublicEnv(
	value: string | undefined,
	name: "NEXT_PUBLIC_SUPABASE_URL" | "NEXT_PUBLIC_SUPABASE_ANON_KEY",
): string {
	if (!value) {
		throw new Error(`Missing required environment variable: ${name}`);
	}
	return value;
}

export function normalizeEmail(value: string) {
	return value.trim().toLowerCase();
}

export function parseAdminEmailList(rawValue: string) {
	return rawValue
		.split(",")
		.map((item) => normalizeEmail(item))
		.filter(Boolean);
}

export function getSupabaseUrl() {
	// Use direct env access so Turbopack can inline NEXT_PUBLIC_* in client code.
	return getRequiredPublicEnv(
		process.env.NEXT_PUBLIC_SUPABASE_URL,
		"NEXT_PUBLIC_SUPABASE_URL",
	);
}

export function getSupabasePublishableKey() {
	const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
	if (anonKey) return anonKey;

	const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
	if (publishableKey) return publishableKey;

	throw new Error(
		"Missing required environment variable: NEXT_PUBLIC_SUPABASE_ANON_KEY",
	);
}

export function getPhotosBucketName() {
	return process.env.SUPABASE_PHOTOS_BUCKET ?? "photos";
}

/**
 * Origin serving photo objects, for connection hints. Returns null rather than
 * throwing so a missing env var cannot break rendering of non-photo pages.
 */
export function getSupabaseOrigin() {
	const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
	if (!url) return null;
	try {
		return new URL(url).origin;
	} catch {
		return null;
	}
}

export function isEmailInAllowlist(
	email: string | null | undefined,
	allowlist: readonly string[],
) {
	if (!email || allowlist.length === 0) return false;
	return allowlist.includes(normalizeEmail(email));
}
