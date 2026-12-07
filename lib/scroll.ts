import type Lenis from "lenis";

/**
 * Module-level handle on the root Lenis instance, so non-React code (the
 * route transition, overlay scroll locks) can stop, start and drive it. Stays
 * null under reduced motion, where Lenis is never created and every helper
 * here falls back to native, instant scrolling.
 */
let lenisInstance: Lenis | null = null;

export function setLenisInstance(instance: Lenis | null) {
	lenisInstance = instance;
}

export function prefersReducedMotion() {
	if (typeof window === "undefined") return false;
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Height the fixed nav covers, read from the per-variant CSS variable. */
function getNavOffset() {
	if (typeof window === "undefined") return 0;
	const raw = getComputedStyle(document.documentElement).getPropertyValue(
		"--nav-offset",
	);
	const value = Number.parseFloat(raw);
	return Number.isFinite(value) ? value : 0;
}

export function stopSmoothScroll() {
	lenisInstance?.stop();
}

export function startSmoothScroll() {
	lenisInstance?.start();
}

/** Jump without animation, keeping Lenis' internal target in sync. */
export function jumpTo(top: number) {
	if (lenisInstance) {
		lenisInstance.scrollTo(top, { immediate: true, force: true });
	}
	window.scrollTo({ top, left: 0, behavior: "auto" });
}

/** Smooth-scroll to the top (instant under reduced motion). */
export function scrollToTop() {
	if (prefersReducedMotion()) {
		jumpTo(0);
		return;
	}
	if (lenisInstance) {
		lenisInstance.scrollTo(0, { duration: 1, easing: (t) => 1 - (1 - t) ** 4 });
		return;
	}
	window.scrollTo({ top: 0, behavior: "smooth" });
}

/** Smooth-scroll to a page offset (instant under reduced motion). */
export function scrollToY(top: number) {
	const target = Math.max(0, top);
	if (prefersReducedMotion()) {
		jumpTo(target);
		return;
	}
	if (lenisInstance) {
		lenisInstance.scrollTo(target, {
			duration: 0.9,
			easing: (t) => 1 - (1 - t) ** 4,
		});
		return;
	}
	window.scrollTo({ top: target, behavior: "smooth" });
}

function elementTop(element: Element, extraOffset: number) {
	return (
		element.getBoundingClientRect().top +
		window.scrollY -
		getNavOffset() -
		extraOffset
	);
}

/** Smooth-scroll to an element (instant under reduced motion), clearing the nav. */
export function scrollToElement(
	element: Element,
	{ extraOffset = 24, immediate = false } = {},
) {
	const top = Math.max(0, elementTop(element, extraOffset));
	if (immediate || prefersReducedMotion()) {
		jumpTo(top);
		return;
	}
	if (lenisInstance) {
		lenisInstance.scrollTo(top, {
			duration: 1,
			easing: (t) => 1 - (1 - t) ** 4,
		});
		return;
	}
	window.scrollTo({ top, behavior: "smooth" });
}

export function scrollToHash(hash: string, options?: { immediate?: boolean }) {
	const id = decodeURIComponent(hash.replace(/^#/, ""));
	if (!id) return false;
	const element = document.getElementById(id);
	if (!element) return false;
	scrollToElement(element, options);
	return true;
}

let lockCount = 0;

/** Locks page scroll for overlays; nests safely. */
export function lockScroll() {
	lockCount += 1;
	if (lockCount > 1) return;
	stopSmoothScroll();
	document.documentElement.setAttribute("data-scroll-locked", "");
}

export function unlockScroll() {
	lockCount = Math.max(0, lockCount - 1);
	if (lockCount > 0) return;
	document.documentElement.removeAttribute("data-scroll-locked");
	startSmoothScroll();
}
