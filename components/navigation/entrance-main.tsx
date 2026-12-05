"use client";

import { type ReactNode, useRef, useState } from "react";
import {
	isRestoringDeep,
	isViewTransitionActive,
} from "@/components/navigation/transition-routing";
import {
	initialEntrancePhase,
	usePageEntrance,
} from "@/components/navigation/use-page-entrance";

/**
 * A page's `<main>`, carrying its entrance state (`data-entrance`, see
 * `usePageEntrance`). On a fresh load it renders settled with `data-direct`,
 * so the page's entrance plays from first paint after a small offset; brought
 * in by a transition it starts waiting, and plays once released
 * (`data-arrival` says which kind brought it). `morph` names
 * the page's `stage-<morph>` panel, for pages a work card opens into.
 */
export function EntranceMain({
	className,
	morph,
	children,
}: {
	className: string;
	morph?: string;
	children: ReactNode;
}) {
	const ref = useRef<HTMLElement>(null);
	const [entrance] = useState(initialEntrancePhase);
	// How it arrived: a card morph (the morph is the panel's entrance) or a
	// page transition. Fixed for the page's life, unlike data-entrance.
	const [arrival] = useState(() =>
		entrance === "settled"
			? undefined
			: isViewTransitionActive()
				? "morph"
				: "page",
	);
	// Back/Forward to well down the page: its entrance runs ahead (see CSS).
	const [restored] = useState(() => arrival === "page" && isRestoringDeep());
	usePageEntrance(ref, morph);

	return (
		<main
			ref={ref}
			className={className}
			data-entrance={entrance}
			data-direct={entrance === "settled" ? "" : undefined}
			data-arrival={arrival}
			data-restored={restored ? "" : undefined}
		>
			{children}
		</main>
	);
}
