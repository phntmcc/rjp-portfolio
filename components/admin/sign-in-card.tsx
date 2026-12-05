"use client";

import { AlertCircle, Loader2 } from "lucide-react";
import { type FormEvent, useEffect, useRef } from "react";
import { AdminCard, step } from "@/components/admin/admin-card";
import { TextRoll } from "@/components/ui/text-roll";

export type SignInPhase = "idle" | "sending" | "sent";

type SignInCardProps = {
	email: string;
	onEmailChange: (value: string) => void;
	phase: SignInPhase;
	error: string | null;
	/** Seconds until another link can be sent; 0 when it can. */
	cooldown: number;
	onSubmit: (event: FormEvent<HTMLFormElement>) => void;
	onResend: () => void;
	onChangeEmail: () => void;
};

/**
 * Signed out: one field and one button. Once the link is sent the card turns
 * into the "check your email" note, with a resend on a cooldown.
 */
export function SignInCard({
	email,
	onEmailChange,
	phase,
	error,
	cooldown,
	onSubmit,
	onResend,
	onChangeEmail,
}: SignInCardProps) {
	const sentHeadingRef = useRef<HTMLHeadingElement>(null);
	const sent = phase === "sent";

	// Moves focus to the confirmation, so a screen reader hears it.
	useEffect(() => {
		if (sent) sentHeadingRef.current?.focus();
	}, [sent]);

	if (sent) {
		return (
			<AdminCard labelledBy="adm-sent-title">
				<div className="adm-card-body" key="sent" data-swap="">
					<h1
						id="adm-sent-title"
						ref={sentHeadingRef}
						tabIndex={-1}
						className="adm-card-title font-display"
					>
						Check your email.
					</h1>
					<p className="adm-card-copy">
						If this address is allowed, a sign-in link is on its way. Look for
						it at <strong className="adm-card-email">{email.trim()}</strong> and
						open it on this device to land back here, signed in.
					</p>
					{error ? (
						<FieldError id="adm-resend-error">{error}</FieldError>
					) : null}
					<div className="adm-card-actions">
						<button
							type="button"
							onClick={onResend}
							disabled={cooldown > 0}
							className="pg-btn adm-btn-block roll-trigger"
							aria-describedby={error ? "adm-resend-error" : undefined}
						>
							{cooldown > 0 ? (
								<span className="tabular-nums">Resend in {cooldown}s</span>
							) : (
								<TextRoll>Resend link</TextRoll>
							)}
						</button>
						<button
							type="button"
							onClick={onChangeEmail}
							className="adm-link-btn"
						>
							Use a different email
						</button>
					</div>
				</div>
			</AdminCard>
		);
	}

	const sending = phase === "sending";

	return (
		<AdminCard labelledBy="adm-signin-title">
			<div className="adm-card-body" key="form">
				<h1
					id="adm-signin-title"
					className="adm-card-title font-display enter-soft"
					style={step(1)}
				>
					Darkroom.
				</h1>
				<p className="adm-card-copy enter-soft" style={step(2)}>
					Where new photos get developed. Sign in with your email and a one-time
					link goes straight to your inbox.
				</p>
				<form
					onSubmit={onSubmit}
					noValidate
					className="adm-form enter-soft"
					style={step(3)}
				>
					<label htmlFor="adm-email" className="adm-label">
						Email
					</label>
					<input
						id="adm-email"
						type="email"
						name="email"
						autoComplete="email"
						inputMode="email"
						spellCheck={false}
						required
						value={email}
						onChange={(event) => onEmailChange(event.target.value)}
						aria-invalid={error ? true : undefined}
						aria-describedby={error ? "adm-email-error" : undefined}
						className="adm-input"
						placeholder="you@example.com"
					/>
					{error ? <FieldError id="adm-email-error">{error}</FieldError> : null}
					<button
						type="submit"
						disabled={sending || cooldown > 0}
						className="pg-btn pg-btn-primary adm-btn-block roll-trigger"
					>
						{sending ? (
							<>
								<Loader2 aria-hidden className="size-[1em] animate-spin" />
								Sending link
							</>
						) : cooldown > 0 ? (
							<span className="tabular-nums">Try again in {cooldown}s</span>
						) : (
							<TextRoll>Send sign-in link</TextRoll>
						)}
					</button>
				</form>
			</div>
		</AdminCard>
	);
}

function FieldError({ id, children }: { id: string; children: string }) {
	return (
		<p id={id} role="alert" className="adm-field-error">
			<AlertCircle aria-hidden className="adm-field-error-icon" />
			<span>{children}</span>
		</p>
	);
}
