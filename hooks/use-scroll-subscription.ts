"use client";

import { useLenis } from "lenis/react";
import { useEffect, useRef } from "react";

/**
 * Calls `onFrame` at most once per animation frame whenever the page scrolls.
 * Subscribes to Lenis when it is running (so smoothed frames are seen), and to
 * the native scroll event otherwise.
 */
export function useScrollFrame(onFrame: () => void) {
	const lenis = useLenis();
	const callbackRef = useRef(onFrame);

	useEffect(() => {
		callbackRef.current = onFrame;
	});

	useEffect(() => {
		let frame = 0;
		const run = () => {
			frame = 0;
			callbackRef.current();
		};
		const schedule = () => {
			if (frame) return;
			frame = window.requestAnimationFrame(run);
		};

		schedule();
		window.addEventListener("resize", schedule);
		if (lenis) {
			lenis.on("scroll", schedule);
		} else {
			window.addEventListener("scroll", schedule, { passive: true });
		}

		return () => {
			if (frame) window.cancelAnimationFrame(frame);
			window.removeEventListener("resize", schedule);
			if (lenis) {
				lenis.off("scroll", schedule);
			} else {
				window.removeEventListener("scroll", schedule);
			}
		};
	}, [lenis]);
}

/**
 * Tracks scroll direction with a small dead zone. Reports `true` from
 * `onChange` when the user is scrolling down past `minY`, false when scrolling
 * up or near the top.
 */
export function useScrollDirection(
	onChange: (state: { down: boolean; scrolled: boolean }) => void,
	{ minY = 80, threshold = 6 } = {},
) {
	const lastYRef = useRef(0);
	const stateRef = useRef({ down: false, scrolled: false });
	const onChangeRef = useRef(onChange);

	useEffect(() => {
		onChangeRef.current = onChange;
	});

	useScrollFrame(() => {
		if (document.documentElement.hasAttribute("data-scroll-locked")) return;
		const y = window.scrollY;
		const delta = y - lastYRef.current;
		const scrolled = y > 8;
		let down = stateRef.current.down;

		if (y < minY) {
			down = false;
			lastYRef.current = y;
		} else if (Math.abs(delta) >= threshold) {
			down = delta > 0;
			lastYRef.current = y;
		}

		if (
			down !== stateRef.current.down ||
			scrolled !== stateRef.current.scrolled
		) {
			stateRef.current = { down, scrolled };
			onChangeRef.current(stateRef.current);
		}
	});
}
