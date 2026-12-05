import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabasePublishableKey, getSupabaseUrl } from "@/lib/supabase/env";
import { getSupabaseServiceKey } from "@/lib/supabase/server-env";

const serverAuthConfig = {
	auth: {
		autoRefreshToken: false,
		persistSession: false,
	},
};

export function createSupabasePublicServerClient() {
	return createClient(
		getSupabaseUrl(),
		getSupabasePublishableKey(),
		serverAuthConfig,
	);
}

export function createSupabaseServiceServerClient() {
	return createClient(
		getSupabaseUrl(),
		getSupabaseServiceKey(),
		serverAuthConfig,
	);
}
