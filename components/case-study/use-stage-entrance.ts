"use client";

import type { RefObject } from "react";
import { usePageEntrance } from "@/components/navigation/use-page-entrance";

/**
 * The case study's stage entrance is the shared page entrance, released a
 * beat before its `stage-<slug>` panel lands when it arrives by morph.
 */
export { initialEntrancePhase } from "@/components/navigation/use-page-entrance";

export function useStageEntrance(
	ref: RefObject<HTMLElement | null>,
	slug: string,
) {
	usePageEntrance(ref, slug);
}
