import "server-only";
import { normalizeEmail, parseAdminEmailList } from "@/lib/supabase/env";

/** Server-only environment values. Importing this from client code fails the build. */

function getRequiredEnv(name: string): string {
	const value = process.env[name];
	if (!value) {
		throw new Error(`Missing required environment variable: ${name}`);
	}
	return value;
}

export function getSupabaseServiceKey() {
	return (
		process.env.SUPABASE_SERVICE_ROLE_KEY ??
		process.env.SUPABASE_SECRET_KEY ??
		getRequiredEnv("SUPABASE_SERVICE_ROLE_KEY")
	);
}

export function getServerAdminEmailAllowlist() {
	const fromList = parseAdminEmailList(process.env.SUPABASE_ADMIN_EMAILS ?? "");
	if (fromList.length > 0) return fromList;
	const single = normalizeEmail(process.env.SUPABASE_ADMIN_EMAIL ?? "");
	return single ? [single] : [];
}
