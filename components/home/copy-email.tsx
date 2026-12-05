"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type CopyEmailProps = {
	email: string;
};

/**
 * The email as a large mailto line with a nav-style Copy button beside it.
 * Copying swaps the button to "Copied" for a moment and announces it; if the
 * clipboard is unavailable it falls back to opening the mail app.
 */
export function CopyEmail({ email }: CopyEmailProps) {
	const [copied, setCopied] = useState(false);
	const timerRef = useRef<number | null>(null);

	useEffect(
		() => () => {
			if (timerRef.current !== null) window.clearTimeout(timerRef.current);
		},
		[],
	);

	const copy = useCallback(async () => {
		try {
			await navigator.clipboard.writeText(email);
		} catch {
			window.location.href = `mailto:${email}`;
			return;
		}
		setCopied(true);
		if (timerRef.current !== null) window.clearTimeout(timerRef.current);
		timerRef.current = window.setTimeout(() => setCopied(false), 2200);
	}, [email]);

	return (
		<div className="flex flex-wrap items-center gap-x-3 gap-y-2">
			<a
				href={`mailto:${email}`}
				className="min-w-0 rounded-md font-display text-[clamp(22px,2.4vw,30px)] leading-[1.15] font-semibold tracking-[-0.025em] break-all text-ink underline decoration-ink/20 decoration-2 underline-offset-[6px] transition-[text-decoration-color] duration-200 hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
			>
				{email}
			</a>
			<button
				type="button"
				onClick={copy}
				aria-label={copied ? "Email copied" : `Copy email address ${email}`}
				data-copied={copied ? "" : undefined}
				className="copy-btn nav-item nav-item-solid relative overflow-hidden"
			>
				<span className="copy-btn-idle">Copy</span>
				<span
					aria-hidden
					className="copy-btn-done absolute inset-0 grid place-items-center"
				>
					Copied
				</span>
			</button>
			<span aria-live="polite" className="sr-only">
				{copied ? "Email address copied" : ""}
			</span>
		</div>
	);
}
