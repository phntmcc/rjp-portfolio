import type { CSSProperties, ReactNode } from "react";
import { MarkLogo } from "@/components/layout/mark-logo";

export const step = (i: number) => ({ "--i": i }) as CSSProperties;

/** A tiny instant print with the RP mark developing on it. */
export function AdminBadge() {
	return (
		<span aria-hidden className="adm-badge">
			<span className="adm-badge-print">
				<span className="adm-badge-img">
					<MarkLogo className="adm-badge-mark" color="var(--accent-ink)" />
				</span>
			</span>
		</span>
	);
}

/**
 * The calm, centred card the signed-out and not-allowed states sit on:
 * the badge, then whatever the state needs.
 */
export function AdminCard({
	labelledBy,
	children,
}: {
	labelledBy: string;
	children: ReactNode;
}) {
	return (
		<section className="adm-auth" aria-labelledby={labelledBy}>
			<div className="adm-card">
				<AdminBadge />
				{children}
			</div>
		</section>
	);
}
