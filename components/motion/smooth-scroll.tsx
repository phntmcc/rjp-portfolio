"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { useEffect } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { setLenisInstance } from "@/lib/scroll";

/**
 * Light-touch values: a high lerp so the wheel feels responsive rather than
 * floaty, native touch (no syncTouch), and no anchor hijacking since in-page
 * jumps go through `scrollToElement` with the nav offset.
 */
const LENIS_OPTIONS = {
	lerp: 0.13,
	smoothWheel: true,
	syncTouch: false,
	anchors: false,
	autoRaf: true,
} as const;

function LenisRegistrar() {
	const lenis = useLenis();
	useEffect(() => {
		setLenisInstance(lenis ?? null);
		return () => setLenisInstance(null);
	}, [lenis]);
	return null;
}

/**
 * Mounts the root Lenis instance as a childless sibling of the page, so turning
 * it off (reduced motion) never remounts the app tree.
 */
export function SmoothScroll() {
	const reducedMotion = useReducedMotion();

	if (reducedMotion) return null;

	return (
		<>
			<ReactLenis root options={LENIS_OPTIONS} />
			<LenisRegistrar />
		</>
	);
}
