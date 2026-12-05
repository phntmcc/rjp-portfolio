"use client";

import type { Session } from "@supabase/supabase-js";
import { Loader2 } from "lucide-react";
import {
	type FormEvent,
	type ReactNode,
	useCallback,
	useEffect,
	useMemo,
	useState,
} from "react";
import {
	AccessErrorCard,
	NotAllowedCard,
} from "@/components/admin/not-allowed-card";
import { SignInCard, type SignInPhase } from "@/components/admin/sign-in-card";
import type { ExistingLocation } from "@/components/admin/upload-format";
import { UploadScreen } from "@/components/admin/upload-screen";
import { EntranceMain } from "@/components/navigation/entrance-main";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { usePhotoUploadQueue } from "./use-photo-upload-queue";

/** Supabase allows one magic link per address about once a minute. */
const RESEND_COOLDOWN_S = 60;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Whether the signed-in account may upload, as the server decides it. */
type Access = "checking" | "allowed" | "denied" | "error";

/**
 * A magic link that failed comes back with the reason in the URL hash
 * (`#error_code=otp_expired&...`). Reads it, words it, and tidies the URL.
 */
function takeLinkError() {
	if (typeof window === "undefined" || !window.location.hash) return null;
	const params = new URLSearchParams(window.location.hash.slice(1));
	const code = params.get("error_code") ?? params.get("error");
	if (!code) return null;
	window.history.replaceState(
		null,
		"",
		window.location.pathname + window.location.search,
	);
	return code === "otp_expired"
		? "That sign-in link has expired or was already used. Send a new one."
		: "That sign-in link didn't work. Send a new one.";
}

/** Seconds Supabase asks to wait before another link ("after 42 seconds"). */
function readCooldown(message: string | undefined) {
	const wait = /after (\d+) seconds?/i.exec(message ?? "");
	return wait ? Number(wait[1]) : RESEND_COOLDOWN_S;
}

export default function AdminPhotosPage() {
	const supabase = useMemo(() => createSupabaseBrowserClient(), []);
	const [session, setSession] = useState<Session | null>(null);
	const [loadingSession, setLoadingSession] = useState(true);
	const [email, setEmail] = useState("");
	const [phase, setPhase] = useState<SignInPhase>("idle");
	const [authError, setAuthError] = useState<string | null>(null);
	const [cooldown, setCooldown] = useState(0);
	// The server's answer, for the account it was asked about.
	const [checked, setChecked] = useState<{
		userId: string;
		access: Exclude<Access, "checking">;
	} | null>(null);
	const [accessAttempt, setAccessAttempt] = useState(0);
	const [places, setPlaces] = useState<ExistingLocation[]>([]);

	// Read per request: a long batch can outlive the access token, and the
	// client refreshes it in the background.
	const getAccessToken = useCallback(async () => {
		const { data } = await supabase.auth.getSession();
		return data.session?.access_token ?? null;
	}, [supabase]);
	const queue = usePhotoUploadQueue(getAccessToken);

	useEffect(() => {
		void supabase.auth
			.getSession()
			.then(({ data }) => {
				setSession(data.session);
				if (!data.session) {
					const linkError = takeLinkError();
					if (linkError) setAuthError(linkError);
				}
			})
			.finally(() => setLoadingSession(false));

		const {
			data: { subscription },
		} = supabase.auth.onAuthStateChange((_event, nextSession) => {
			setSession(nextSession);
		});

		return () => subscription.unsubscribe();
	}, [supabase]);

	useEffect(() => {
		if (cooldown <= 0) return;
		const timer = window.setTimeout(() => setCooldown((s) => s - 1), 1000);
		return () => window.clearTimeout(timer);
	}, [cooldown]);

	// The server decides who may upload: the locations route answers 200 for
	// an admin and 401 `auth_denied` for anyone else. Re-checked per account
	// (not per token refresh), and it brings the place suggestions with it.
	const userId = session?.user.id ?? null;
	const access: Access =
		userId && checked?.userId === userId ? checked.access : "checking";
	// biome-ignore lint/correctness/useExhaustiveDependencies: accessAttempt re-runs the check on "Try again".
	useEffect(() => {
		if (!userId) return;
		let cancelled = false;
		const settle = (result: Exclude<Access, "checking">) => {
			if (!cancelled) setChecked({ userId, access: result });
		};

		void (async () => {
			try {
				const token = await getAccessToken();
				if (!token) {
					if (!cancelled) setSession(null);
					return;
				}
				const response = await fetch("/api/admin/photos/locations", {
					headers: { Authorization: `Bearer ${token}` },
				});
				const payload = (await response.json().catch(() => null)) as {
					locations?: ExistingLocation[];
					code?: string;
				} | null;
				if (cancelled) return;
				if (response.ok) {
					setPlaces(payload?.locations ?? []);
					settle("allowed");
				} else if (response.status === 401 && payload?.code === "auth_denied") {
					settle("denied");
				} else if (response.status === 401) {
					// No usable token after all: back to signing in.
					await supabase.auth.signOut();
					if (!cancelled) setSession(null);
				} else {
					settle("error");
				}
			} catch {
				settle("error");
			}
		})();

		return () => {
			cancelled = true;
		};
	}, [userId, getAccessToken, supabase, accessAttempt]);

	const sendLink = async () => {
		setAuthError(null);
		const normalizedEmail = email.trim().toLowerCase();

		if (!EMAIL_PATTERN.test(normalizedEmail)) {
			setAuthError("That doesn't look like an email address.");
			return;
		}

		const redirectTo =
			typeof window !== "undefined"
				? `${window.location.origin}/admin/photos`
				: undefined;

		const wasSent = phase === "sent";
		setPhase("sending");
		let waitFor = RESEND_COOLDOWN_S;
		try {
			const { error } = await supabase.auth.signInWithOtp({
				email: normalizedEmail,
				options: { shouldCreateUser: false, emailRedirectTo: redirectTo },
			});
			// Unknown addresses, refusals and rate limits all get the same
			// neutral confirmation, so the page never says who is allowed.
			if (error) waitFor = readCooldown(error.message);
		} catch {
			// Only a request that never got out is reported as an error.
			setAuthError(
				"Couldn't reach the sign-in service. Check your connection and try again.",
			);
			setPhase(wasSent ? "sent" : "idle");
			return;
		}

		setCooldown(waitFor);
		setPhase("sent");
	};

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		void sendLink();
	};

	const handleSignOut = async () => {
		await supabase.auth.signOut();
		setSession(null);
		setChecked(null);
		setPhase("idle");
		setAuthError(null);
	};

	const userEmail = session?.user.email ?? "";
	const loading = loadingSession || (session !== null && access === "checking");

	let content: ReactNode;
	if (loading) {
		content = (
			<div className="adm-loading" role="status">
				<Loader2 aria-hidden className="adm-loading-icon animate-spin" />
				<span className="sr-only">Checking your session</span>
			</div>
		);
	} else if (!session) {
		content = (
			<SignInCard
				email={email}
				onEmailChange={(value) => {
					setEmail(value);
					if (authError) setAuthError(null);
				}}
				phase={phase}
				error={authError}
				cooldown={cooldown}
				onSubmit={handleSubmit}
				onResend={() => void sendLink()}
				onChangeEmail={() => {
					setPhase("idle");
					setAuthError(null);
				}}
			/>
		);
	} else if (access === "denied") {
		content = (
			<NotAllowedCard
				email={userEmail}
				onSignOut={() => void handleSignOut()}
			/>
		);
	} else if (access === "error") {
		content = (
			<AccessErrorCard
				onRetry={() => {
					setChecked(null);
					setAccessAttempt((n) => n + 1);
				}}
				onSignOut={() => void handleSignOut()}
			/>
		);
	} else {
		content = (
			<UploadScreen
				userEmail={userEmail}
				onSignOut={() => void handleSignOut()}
				queue={queue}
				places={places}
			/>
		);
	}

	return <EntranceMain className="pg adm-page">{content}</EntranceMain>;
}
