"use client";

import type { ReactNode } from "react";
import { useSiteOverlays } from "@/components/nav/site-overlays";

/** Opens the shared contact modal. */
export function SayHiButton({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	const { openContact } = useSiteOverlays();
	return (
		<button
			type="button"
			onClick={openContact}
			aria-haspopup="dialog"
			className={className}
		>
			{children}
		</button>
	);
}
