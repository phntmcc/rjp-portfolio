"use client";

import { type RefObject, useEffect, useRef } from "react";
import { lockScroll, unlockScroll } from "@/lib/scroll";

const FOCUSABLE =
	'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

type UseDialogOptions = {
	open: boolean;
	onClose: () => void;
	containerRef: RefObject<HTMLElement | null>;
	/** Element to focus on open; defaults to the first focusable inside. */
	initialFocus?: () => HTMLElement | null | undefined;
};

/**
 * Shared modal behaviour: locks page scroll (Lenis stopped), moves focus in on
 * open, traps Tab inside `containerRef`, closes on Esc, and hands focus back
 * to whatever had it before opening.
 */
export function useDialog({
	open,
	onClose,
	containerRef,
	initialFocus,
}: UseDialogOptions) {
	const initialFocusRef = useRef(initialFocus);

	useEffect(() => {
		initialFocusRef.current = initialFocus;
	});

	useEffect(() => {
		if (!open) return;

		const returnTo =
			document.activeElement instanceof HTMLElement
				? document.activeElement
				: null;
		lockScroll();

		const focusTimer = window.setTimeout(() => {
			const container = containerRef.current;
			const target =
				initialFocusRef.current?.() ??
				Array.from(
					container?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [],
				).find((element) => element.getClientRects().length > 0);
			target?.focus({ preventScroll: true });
		}, 30);

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				event.preventDefault();
				onClose();
				return;
			}
			if (event.key !== "Tab") return;
			const container = containerRef.current;
			if (!container) return;
			const focusables = Array.from(
				container.querySelectorAll<HTMLElement>(FOCUSABLE),
			).filter((element) => element.getClientRects().length > 0);
			if (focusables.length === 0) return;
			const first = focusables[0];
			const last = focusables[focusables.length - 1];
			const active = document.activeElement;
			const inside = active ? container.contains(active) : false;
			if (event.shiftKey && (active === first || !inside)) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && (active === last || !inside)) {
				event.preventDefault();
				first.focus();
			}
		};

		document.addEventListener("keydown", onKeyDown);
		return () => {
			window.clearTimeout(focusTimer);
			document.removeEventListener("keydown", onKeyDown);
			unlockScroll();
			if (returnTo?.isConnected) returnTo.focus({ preventScroll: true });
		};
	}, [open, onClose, containerRef]);
}
