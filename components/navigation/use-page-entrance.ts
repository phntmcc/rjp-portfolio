"use client";

import { type RefObject, useEffect } from "react";
import {
	isPageTransitionActive,
	isViewTransitionActive,
	whenPageRevealed,
} from "@/components/navigation/transition-routing";

/**
 * Where a page's entrance is, as `data-entrance` on its `<main>`:
 * - `waiting`: arrived through a transition; every beat is created paused
 *   (CSS), so none of it plays while the page is hidden or being captured.
 * - `playing`: released. After a morph, a beat before the panel lands (the
 *   copy and collage have their own transition layers above it, so they show
 *   as they play); after a page transition, the moment the page is revealed.
 * - `settled`: no transition in progress (also a fresh load, where the beats
 *   simply play from first paint after a small `data-direct` offset).
 */
export type EntrancePhase = "waiting" | "playing" | "settled";

/** Release this long before the panel's morph ends (~70% through it). */
const RELEASE_LEAD_MS = 200;
/** Give up looking for the transition's animations after this long. */
const WATCH_LIMIT_MS = 1500;
/** Safety net: never wait on a transition longer than this. */
const SETTLE_LIMIT_MS = 2500;
/** A page transition's entrance counts as settled this long after release. */
const PAGE_SETTLE_MS = 1400;
/** Never hold a page transition's entrance longer than this. */
const PAGE_WAIT_LIMIT_MS = 9000;

/** For `useState`: waiting if a transition is bringing this page in. */
export function initialEntrancePhase(): EntrancePhase {
	return isViewTransitionActive() || isPageTransitionActive()
		? "waiting"
		: "settled";
}

function pseudoOf(animation: Animation) {
	const effect = animation.effect;
	return effect instanceof KeyframeEffect ? effect.pseudoElement : null;
}

function remainingOf(animation: Animation) {
	const end = Number(animation.effect?.getComputedTiming().endTime ?? 0);
	return end - Number(animation.currentTime ?? 0);
}

/**
 * Drives `data-entrance` on `ref` (imperatively, so nothing re-renders).
 * Through a morph it finds the running view transition's animations and
 * releases the entrance a beat before `stage-<morph>` lands, settling once the
 * transition ends. Through a page transition it releases when the page is
 * revealed.
 */
export function usePageEntrance(
	ref: RefObject<HTMLElement | null>,
	morph?: string,
) {
	useEffect(() => {
		const element = ref.current;
		if (!element || element.dataset.entrance !== "waiting") return;

		let frame = 0;
		let releaseTimer = 0;
		let settleTimer = 0;
		let safety = 0;
		let unsubscribe = () => {};
		const started = performance.now();

		const release = () => {
			if (element.dataset.entrance === "waiting") {
				element.dataset.entrance = "playing";
			}
		};
		const settle = () => {
			cleanup();
			element.dataset.entrance = "settled";
		};

		const observer = new MutationObserver(() => {
			if (!isViewTransitionActive()) settle();
		});

		function cleanup() {
			cancelAnimationFrame(frame);
			window.clearTimeout(releaseTimer);
			window.clearTimeout(settleTimer);
			window.clearTimeout(safety);
			observer.disconnect();
			unsubscribe();
		}

		// A page transition: wait for the reveal, then let it play out.
		if (!isViewTransitionActive()) {
			safety = window.setTimeout(settle, PAGE_WAIT_LIMIT_MS);
			if (!isPageTransitionActive()) {
				settle();
				return cleanup;
			}
			unsubscribe = whenPageRevealed(() => {
				release();
				window.clearTimeout(safety);
				settleTimer = window.setTimeout(settle, PAGE_SETTLE_MS);
			});
			return cleanup;
		}

		// A morph.
		safety = window.setTimeout(settle, SETTLE_LIMIT_MS);
		const watch = () => {
			frame = 0;
			const animations = document
				.getAnimations()
				.filter((animation) =>
					pseudoOf(animation)?.startsWith("::view-transition"),
				);
			if (
				animations.length > 0 &&
				animations.every((animation) => animation.currentTime !== null)
			) {
				const stage = morph
					? animations.find(
							(animation) =>
								pseudoOf(animation) ===
								`::view-transition-group(stage-${morph})`,
						)
					: undefined;
				const remaining = stage
					? remainingOf(stage)
					: Math.max(...animations.map(remainingOf));
				releaseTimer = window.setTimeout(
					release,
					Math.max(0, remaining - RELEASE_LEAD_MS),
				);
				return;
			}
			if (performance.now() - started > WATCH_LIMIT_MS) {
				release();
				return;
			}
			frame = requestAnimationFrame(watch);
		};

		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ["data-vt-active"],
		});
		frame = requestAnimationFrame(watch);
		return cleanup;
	}, [ref, morph]);
}
