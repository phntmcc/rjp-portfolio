"use client";

import Link from "next/link";
import { AdminCard, step } from "@/components/admin/admin-card";
import { TextRoll } from "@/components/ui/text-roll";

/** Signed in, but not with an account on the allowlist. */
export function NotAllowedCard({
	email,
	onSignOut,
}: {
	email: string;
	onSignOut: () => void;
}) {
	return (
		<AdminCard labelledBy="adm-denied-title">
			<div className="adm-card-body">
				<h1
					id="adm-denied-title"
					className="adm-card-title font-display enter-soft"
					style={step(1)}
				>
					Not on the list.
				</h1>
				<p className="adm-card-copy enter-soft" style={step(2)}>
					You&rsquo;re signed in as{" "}
					<strong className="adm-card-email">
						{email || "another account"}
					</strong>
					, but this account can&rsquo;t upload photos. Sign out and use the
					site&rsquo;s admin account instead.
				</p>
				<div className="adm-card-actions enter-soft" style={step(3)}>
					<button
						type="button"
						onClick={onSignOut}
						className="pg-btn pg-btn-primary adm-btn-block roll-trigger"
					>
						<TextRoll>Sign out</TextRoll>
					</button>
					<Link href="/photography" className="adm-link-btn">
						Look at the photos instead
					</Link>
				</div>
			</div>
		</AdminCard>
	);
}

/** Signed in, but the access check itself failed (offline, server down). */
export function AccessErrorCard({
	onRetry,
	onSignOut,
}: {
	onRetry: () => void;
	onSignOut: () => void;
}) {
	return (
		<AdminCard labelledBy="adm-access-title">
			<div className="adm-card-body">
				<h1
					id="adm-access-title"
					className="adm-card-title font-display enter-soft"
					style={step(1)}
				>
					Can&rsquo;t check in.
				</h1>
				<p className="adm-card-copy enter-soft" style={step(2)}>
					The site couldn&rsquo;t confirm your access just now. Check your
					connection and try again.
				</p>
				<div className="adm-card-actions enter-soft" style={step(3)}>
					<button
						type="button"
						onClick={onRetry}
						className="pg-btn pg-btn-primary adm-btn-block roll-trigger"
					>
						<TextRoll>Try again</TextRoll>
					</button>
					<button type="button" onClick={onSignOut} className="adm-link-btn">
						Sign out
					</button>
				</div>
			</div>
		</AdminCard>
	);
}
