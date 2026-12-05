"use client";

import { type RefObject, useEffect } from "react";

type SlidingPillOptions = {
	/** Re-place the pill at rest whenever this changes (e.g. the pathname). */
	restKey?: unknown;
	/** Follow pointer hover (nav rows); off for lists driven by focus only. */
	followPointer?: boolean;
	/**
	 * Where hover and focus are listened for, if wider than the list (the nav
	 * uses its whole row, so the Menu button beside the list can take the pill).
	 */
	rootRef?: RefObject<HTMLElement | null>;
};

/** Transitions that move items around, after which the pill re-measures. */
const LAYOUT_PROPS = new Set(["transform", "translate", "width", "max-width"]);

const ITEM = "[data-pill-item]";
const REST = "[data-pill-rest]";

/**
 * A soft pill that slides behind a list's items. It rests under the item
 * marked `data-pill-rest` (or hides when none is), glides to whichever item
 * is hovered or focused, and glides back when the pointer or focus leaves.
 * Measured against the list (which must be `position: relative`) and kept in
 * step with resizes and font loads.
 */
export function useSlidingPill(
	listRef: RefObject<HTMLElement | null>,
	pillRef: RefObject<HTMLElement | null>,
	{ restKey, followPointer = true, rootRef }: SlidingPillOptions = {},
) {
	// biome-ignore lint/correctness/useExhaustiveDependencies: restKey re-places the pill when the active item changes.
	useEffect(() => {
		const list = listRef.current;
		const pill = pillRef.current;
		if (!list || !pill) return;
		const root = rootRef?.current ?? list;

		let current: HTMLElement | null = null;
		// Already showing (the effect re-ran because the rest item changed):
		// glide to the new rest rather than jumping.
		let visible = pill.style.opacity === "1";
		let placed = "";

		const place = (target: HTMLElement | null, animate: boolean) => {
			current = target;
			if (!target) {
				pill.style.opacity = "0";
				visible = false;
				return;
			}
			// Appearing from hidden: jump into place, then fade in.
			const instant = !animate || !visible;
			// Measured by rect against the pill's container, so items outside the
			// list (or mid-transform) still land in the right spot.
			const base = (pill.offsetParent as HTMLElement | null) ?? list;
			const from = base.getBoundingClientRect();
			const rect = target.getBoundingClientRect();
			const x = rect.left - from.left - base.clientLeft + base.scrollLeft;
			const y = rect.top - from.top - base.clientTop + base.scrollTop;
			// A re-measure that lands where the pill is already headed changes
			// nothing (and must not cut short a glide in progress).
			const box = `${x},${y},${rect.width},${rect.height}`;
			if (visible && box === placed) return;
			placed = box;
			if (instant) pill.style.transition = "none";
			pill.style.transform = `translate3d(${x}px, ${y}px, 0)`;
			pill.style.width = `${rect.width}px`;
			pill.style.height = `${rect.height}px`;
			if (instant) {
				void pill.offsetWidth;
				pill.style.transition = "";
			}
			pill.style.opacity = "1";
			visible = true;
		};

		const rest = () => root.querySelector<HTMLElement>(REST);
		const itemFrom = (target: EventTarget | null) =>
			target instanceof Element
				? (target.closest(ITEM) as HTMLElement | null)
				: null;

		place(rest(), visible);

		const onPointerOver = (event: PointerEvent) => {
			const item = itemFrom(event.target);
			if (item && item !== current) place(item, true);
		};
		const onPointerLeave = () => {
			if (root.contains(document.activeElement)) {
				const focused = itemFrom(document.activeElement);
				if (focused) {
					place(focused, true);
					return;
				}
			}
			place(rest(), true);
		};
		const onFocusIn = (event: FocusEvent) => {
			const item = itemFrom(event.target);
			if (item) place(item, true);
		};
		const onFocusOut = (event: FocusEvent) => {
			const next = event.relatedTarget;
			if (next instanceof Node && root.contains(next)) return;
			place(rest(), true);
		};
		// Re-measure in place; an item that stopped being one hands back to rest.
		const refresh = () => {
			if (current && (!current.isConnected || !current.matches(ITEM))) {
				place(rest(), visible);
				return;
			}
			place(current, false);
		};
		const onTransitionEnd = (event: TransitionEvent) => {
			if (event.target === pill || !LAYOUT_PROPS.has(event.propertyName))
				return;
			refresh();
		};

		if (followPointer) {
			root.addEventListener("pointerover", onPointerOver);
			root.addEventListener("pointerleave", onPointerLeave);
		}
		root.addEventListener("focusin", onFocusIn);
		root.addEventListener("focusout", onFocusOut);
		root.addEventListener("transitionend", onTransitionEnd);

		const observer = new ResizeObserver(refresh);
		observer.observe(list);
		document.fonts?.ready.then(refresh).catch(() => {});

		return () => {
			root.removeEventListener("pointerover", onPointerOver);
			root.removeEventListener("pointerleave", onPointerLeave);
			root.removeEventListener("focusin", onFocusIn);
			root.removeEventListener("focusout", onFocusOut);
			root.removeEventListener("transitionend", onTransitionEnd);
			observer.disconnect();
		};
	}, [listRef, pillRef, rootRef, restKey, followPointer]);
}
