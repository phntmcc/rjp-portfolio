import "server-only";
import { isEmailInAllowlist } from "@/lib/supabase/env";
import { getServerAdminEmailAllowlist } from "@/lib/supabase/server-env";

export function isAdminEmailAllowed(email: string | null | undefined) {
	return isEmailInAllowlist(email, getServerAdminEmailAllowlist());
}
