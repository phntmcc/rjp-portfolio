"use client";

import {
	jumpTo,
	prefersReducedMotion,
	scrollToHash,
	scrollToTop,
	startSmoothScroll,
	stopSmoothScroll,
} from "@/lib/scroll";

/**
 * Route transitions, in two kinds:
 *
 * - **Morph**: a work card opening into its page (home or /projects into a
 *   case study or photography, a case study's next-up card into the next
 *   one) and back again. Runs on the View Transitions API: the update
 *   callback resolves once the new route has committed (see
 *   `RouteTransitions`), which is when scroll is set, so the browser captures
 *   the new page at its final scroll position. The card's pastel ground and
 *   cover share `stage-<slug>` / `cover-<slug>` names with the page's stage;
 *   every other stage or cover on either page is muted for the transition so
 *   it can't paint over the rest of the page.
 *
 * - **Page**: everything else. No snapshots: the live page sinks and fades
 *   (`html[data-route="exit"]`) while the next route loads, the commit is held
 *   until the exit has mostly played, the new page waits (hidden) a moment for
 *   the images in its first viewport, then `html[data-route="enter"]` fades it
 *   up and releases its own entrance (`usePageEntrance`). The nav sits outside
 *   the page, so it never moves; its pill glides to the new link on click.
 *
 * Reduced motion swaps routes instantly.
 */

type RouterLike = {
	push: (href: string, options?: { scroll?: boolean }) => void;
};

export type NavDirection = "forward" | "backward";

type PendingCommit = {
	pathname: string;
	hash: string;
	/** Scroll position to restore instead of jumping to the top (history pops). */
	restoreY: number | null;
	/** Called after scroll is set for the new page. */
	resolve: () => void;
};

/** Never wait on a view transition's commit longer than this. */
const COMMIT_TIMEOUT_MS = 3500;
/** The commit is held this long into the exit (it lasts ~280ms). */
const EXIT_HOLD_MS = 230;
/** Give up on a page transition whose route never commits. */
const PAGE_COMMIT_TIMEOUT_MS = 8000;
/** Longest the entering page waits, hidden, for its first-viewport images. */
const IMAGE_WAIT_MS = 260;
/** How long the enter fade runs before the page counts as settled. */
const ENTER_SETTLE_MS = 850;

let pendingCommit: PendingCommit | null = null;
let committedPathname: string | null = null;
let isTransitioning = false;
/** Scroll offsets per pathname, so Back lands where the visitor left off. */
const scrollMemory = new Map<string, number>();
/** Where each work card sat (document top), per page, the last time it was left. */
const tileMemory = new Map<string, Map<string, number>>();

/** Resolves once the commit may happen (old page captured, or exit played). */
let commitGate: Promise<void> | null = null;
/** Bumped by every page transition, so stale timers can tell they're stale. */
let pageToken = 0;
let pageCommitTimer = 0;

/* --- Pending pathname (the nav's pill moves on click, not on commit) ----- */

let pendingPathname: string | null = null;
const pendingListeners = new Set<() => void>();

function setPendingPathname(pathname: string | null) {
	if (pendingPathname === pathname) return;
	pendingPathname = pathname;
	for (const listener of pendingListeners) listener();
}

export function subscribePendingPathname(listener: () => void) {
	pendingListeners.add(listener);
	return () => {
		pendingListeners.delete(listener);
	};
}

export function getPendingPathname() {
	return pendingPathname;
}

/* --- Entrance release ----------------------------------------------------- */

const releaseListeners = new Set<() => void>();

/**
 * Runs `callback` when the entering page is revealed (straight away if no
 * page transition is holding it). Returns an unsubscribe.
 */
export function whenPageRevealed(callback: () => void) {
	if (getRoutePhase() !== "exit") {
		callback();
		return () => {};
	}
	releaseListeners.add(callback);
	return () => {
		releaseListeners.delete(callback);
	};
}

export type RoutePhase = "exit" | "enter" | null;

function getRoutePhase(): RoutePhase {
	if (typeof document === "undefined") return null;
	const phase = document.documentElement.dataset.route;
	return phase === "exit" || phase === "enter" ? phase : null;
}

/** True while a page (non-morph) transition is leaving or entering. */
export function isPageTransitionActive() {
	return getRoutePhase() !== null;
}

/* ------------------------------------------------------------------------- */

export function getCommitGate() {
	return commitGate;
}

export function getCommittedPathname() {
	return committedPathname;
}

function supportsViewTransitions() {
	return (
		typeof document !== "undefined" &&
		typeof document.startViewTransition === "function"
	);
}

const TILE_SELECTOR = "a.work-tile[href]";

function rememberPage() {
	if (!committedPathname) return;
	scrollMemory.set(committedPathname, window.scrollY);
	const tiles = new Map<string, number>();
	for (const tile of document.querySelectorAll<HTMLAnchorElement>(
		TILE_SELECTOR,
	)) {
		const href = tile.getAttribute("href");
		if (href) {
			tiles.set(href, tile.getBoundingClientRect().top + window.scrollY);
		}
	}
	tileMemory.set(committedPathname, tiles);
}

/* --- Which kind of transition --------------------------------------------- */

const STAGE_PAGE = /^\/(?:projects\/[^/]+|photography)\/?$/;
const CARD_PAGES = new Set(["/", "/projects"]);

function slugOf(pathname: string) {
	if (pathname.startsWith("/photography")) return "photography";
	return /^\/projects\/([^/]+)/.exec(pathname)?.[1] ?? null;
}

function onScreen(top: number, bottom: number) {
	const margin = Math.min(120, window.innerHeight * 0.15);
	return bottom > margin && top < window.innerHeight - margin;
}

/**
 * A morph needs the card on screen at both ends: the current page's card for
 * the destination (opening), or the destination page's card for this page,
 * where it was last seen and where scroll will land (closing).
 */
function morphSlug(from: string, to: string, restoreY: number | null) {
	if (STAGE_PAGE.test(to)) {
		const tile = document.querySelector(`${TILE_SELECTOR}[href="${to}"]`);
		if (!tile) return null;
		const rect = tile.getBoundingClientRect();
		return onScreen(rect.top, rect.bottom) ? slugOf(to) : null;
	}
	if (STAGE_PAGE.test(from) && CARD_PAGES.has(to)) {
		const top = tileMemory.get(to)?.get(from);
		if (top === undefined) return null;
		const viewTop = top - (restoreY ?? 0);
		return onScreen(viewTop, viewTop + 320) ? slugOf(from) : null;
	}
	return null;
}

/* --- Morph (view transition) ---------------------------------------------- */

/**
 * Mutes every stage and cover name except the pair that morphs, so cards
 * that aren't moving fade with the page instead of being lifted above it.
 */
function muteOtherStages(slug: string) {
	const keep = new Set([`stage-${slug}`, `cover-${slug}`]);
	for (const element of document.querySelectorAll<HTMLElement>(
		"[style*='view-transition-name'], .work-tile-ground, .work-tile-media",
	)) {
		const name = getComputedStyle(element).viewTransitionName;
		if (
			(name.startsWith("stage-") || name.startsWith("cover-")) &&
			!keep.has(name)
		) {
			element.setAttribute("data-vt-mute", "");
		}
	}
}

function unmuteStages() {
	for (const element of document.querySelectorAll("[data-vt-mute]")) {
		element.removeAttribute("data-vt-mute");
	}
	for (const element of document.querySelectorAll("[data-vt-title]")) {
		element.removeAttribute("data-vt-title");
	}
}

/**
 * Closing back into a card: its client and title get their own layer, so
 * they fade in over the panel landing behind them rather than sitting under
 * it until the transition ends.
 */
function liftCardTitle(cardHref: string) {
	const title = document.querySelector(
		`${TILE_SELECTOR}[href="${cardHref}"] .work-tile-inner > :first-child`,
	);
	title?.setAttribute("data-vt-title", "");
}

let morphingSlug: string | null = null;

function markActive(direction: NavDirection, closing: boolean) {
	const root = document.documentElement;
	root.setAttribute("data-vt-active", "");
	root.dataset.vtDirection = direction;
	// Closing back into a card: the old page clears out faster (see CSS).
	root.toggleAttribute("data-vt-closing", closing);
}

function clearActive() {
	const root = document.documentElement;
	root.removeAttribute("data-vt-active");
	root.removeAttribute("data-vt-closing");
	delete root.dataset.vtDirection;
}

/**
 * True while a page transition is bringing a page back (Back/Forward) to a
 * spot well down it, out of sight of its hero. Read while the page renders.
 */
export function isRestoringDeep() {
	if (typeof window === "undefined" || getRoutePhase() !== "exit") return false;
	return (pendingCommit?.restoreY ?? 0) > window.innerHeight * 0.5;
}

/** True while a view transition is capturing or animating. */
export function isViewTransitionActive() {
	return (
		typeof document !== "undefined" &&
		document.documentElement.hasAttribute("data-vt-active")
	);
}

function runViewTransition(
	direction: NavDirection,
	slug: string,
	to: string,
	update: (resolve: () => void) => void,
) {
	isTransitioning = true;
	morphingSlug = slug;
	markActive(direction, CARD_PAGES.has(to));
	muteOtherStages(slug);
	stopSmoothScroll();

	const transition = document.startViewTransition(
		() =>
			new Promise<void>((resolve) => {
				let settled = false;
				const done = () => {
					if (settled) return;
					settled = true;
					window.clearTimeout(timeout);
					resolve();
				};
				const timeout = window.setTimeout(done, COMMIT_TIMEOUT_MS);
				update(done);
			}),
	);

	// A skipped or aborted transition rejects `ready`; the navigation itself
	// still completes, so there is nothing to surface.
	transition.ready.catch(() => {});
	transition.updateCallbackDone.catch(() => {});
	transition.finished
		.catch(() => {})
		.finally(() => {
			isTransitioning = false;
			commitGate = null;
			morphingSlug = null;
			setPendingPathname(null);
			clearActive();
			unmuteStages();
			startSmoothScroll();
		});
}

/* --- Page transition ------------------------------------------------------ */

function clearRoute() {
	const root = document.documentElement;
	delete root.dataset.route;
	delete root.dataset.routeDirection;
	root.style.removeProperty("--route-origin");
}

/** Plays the exit and holds the commit until most of it has run. */
function startExit(direction: NavDirection, pathname: string) {
	const root = document.documentElement;
	const token = ++pageToken;
	isTransitioning = true;
	stopSmoothScroll();
	setPendingPathname(pathname);
	// Scale about the middle of what's on screen, not the top of the page.
	root.style.setProperty(
		"--route-origin",
		`${Math.round(window.scrollY + window.innerHeight * 0.45)}px`,
	);
	root.dataset.routeDirection = direction;
	root.dataset.route = "exit";
	commitGate = new Promise<void>((resolve) => {
		window.setTimeout(resolve, EXIT_HOLD_MS);
	});
	window.clearTimeout(pageCommitTimer);
	// A route that never commits (an error, an aborted navigation) must not
	// leave the page hidden.
	pageCommitTimer = window.setTimeout(() => {
		if (token !== pageToken || getRoutePhase() !== "exit") return;
		pendingCommit = null;
		reveal(token);
	}, PAGE_COMMIT_TIMEOUT_MS);
}

/** Images in the first viewport that haven't loaded yet. */
function pendingImages() {
	const content = document.getElementById("page-content");
	if (!content) return [];
	const images: HTMLImageElement[] = [];
	for (const image of content.querySelectorAll("img")) {
		if (image.complete) continue;
		const rect = image.getBoundingClientRect();
		if (rect.width === 0 || rect.height === 0) continue;
		if (rect.bottom > 0 && rect.top < window.innerHeight) {
			// Lazy images wait on their own visibility check; these are about
			// to be seen, so start them now (from cache, usually, on Back).
			if (image.loading === "lazy") image.loading = "eager";
			images.push(image);
		}
	}
	return images;
}

function waitForImages(limit: number) {
	const images = pendingImages();
	if (images.length === 0) return Promise.resolve();
	const loads = images.map(
		(image) =>
			new Promise<void>((resolve) => {
				image.addEventListener("load", () => resolve(), { once: true });
				image.addEventListener("error", () => resolve(), { once: true });
			}),
	);
	return Promise.race([
		Promise.all(loads).then(() => {}),
		new Promise<void>((resolve) => window.setTimeout(resolve, limit)),
	]);
}

/** Shows the entering page and lets its entrance play. */
function reveal(token: number) {
	if (token !== pageToken) return;
	window.clearTimeout(pageCommitTimer);
	const root = document.documentElement;
	root.dataset.route = "enter";
	commitGate = null;
	isTransitioning = false;
	setPendingPathname(null);
	startSmoothScroll();
	const listeners = [...releaseListeners];
	releaseListeners.clear();
	for (const listener of listeners) listener();
	window.setTimeout(() => {
		if (token === pageToken && getRoutePhase() === "enter") clearRoute();
	}, ENTER_SETTLE_MS);
}

function enterAfterCommit() {
	const token = pageToken;
	// One frame for the new page's styles and image requests to start.
	window.requestAnimationFrame(() => {
		waitForImages(IMAGE_WAIT_MS).then(() => reveal(token));
	});
}

/* --- Entry points ---------------------------------------------------------- */

export function navigateWithTransition(
	router: RouterLike,
	href: string,
	options?: { direction?: NavDirection },
) {
	if (typeof window === "undefined") {
		router.push(href);
		return;
	}

	const url = new URL(href, window.location.href);
	const current = new URL(window.location.href);
	const path = `${url.pathname}${url.search}${url.hash}`;

	if (url.pathname === current.pathname && url.search === current.search) {
		if (url.hash) {
			if (!scrollToHash(url.hash)) router.push(path, { scroll: false });
			window.history.replaceState(window.history.state, "", path);
		} else {
			// Same page: treat as "back to top".
			if (window.scrollY > 0) scrollToTop();
		}
		return;
	}

	if (isTransitioning) return;

	rememberPage();
	const target = { pathname: url.pathname, hash: url.hash, restoreY: null };
	const push = () => router.push(path, { scroll: false });

	if (url.pathname === current.pathname) {
		// Only the query changed: no page swap to animate.
		push();
		return;
	}

	if (prefersReducedMotion()) {
		pendingCommit = { ...target, resolve: () => {} };
		push();
		return;
	}

	const direction = options?.direction ?? "forward";
	const slug = supportsViewTransitions()
		? morphSlug(current.pathname, url.pathname, null)
		: null;

	if (slug) {
		runViewTransition(direction, slug, url.pathname, (resolve) => {
			pendingCommit = { ...target, resolve };
			push();
		});
		return;
	}

	startExit(direction, url.pathname);
	pendingCommit = { ...target, resolve: enterAfterCommit };
	push();
}

/**
 * Browser Back/Forward. Next performs the navigation itself; this only wraps
 * it. The commit gate holds the new route until the old page has been
 * captured (morph) or has mostly left (page), otherwise a cached route could
 * commit straight away.
 */
export function handlePopState() {
	const from = committedPathname;
	const pathname = window.location.pathname;
	if (pathname === from) return;
	if (getRoutePhase() === "exit" && pendingCommit) {
		// Already leaving: just retarget where it lands.
		pendingCommit = {
			...pendingCommit,
			pathname,
			hash: window.location.hash,
			restoreY: scrollMemory.get(pathname) ?? 0,
		};
		setPendingPathname(pathname);
		return;
	}
	if (isTransitioning) return;
	rememberPage();

	const target = {
		pathname,
		hash: window.location.hash,
		restoreY: scrollMemory.get(pathname) ?? 0,
	};

	if (prefersReducedMotion()) {
		pendingCommit = { ...target, resolve: () => {} };
		return;
	}

	const slug =
		from && supportsViewTransitions()
			? morphSlug(from, pathname, target.restoreY)
			: null;

	if (slug) {
		let releaseGate: () => void = () => {};
		commitGate = new Promise<void>((resolve) => {
			releaseGate = resolve;
		});
		runViewTransition("backward", slug, pathname, (resolve) => {
			pendingCommit = { ...target, resolve };
			releaseGate();
		});
		return;
	}

	startExit("backward", pathname);
	pendingCommit = { ...target, resolve: enterAfterCommit };
}

/**
 * Called from a layout effect whenever the pathname commits. Sets the scroll
 * position for the new page, then lets the pending transition continue.
 */
export function handleRouteCommit(pathname: string) {
	const previous = committedPathname;
	committedPathname = pathname;
	if (previous === null || previous === pathname) return;

	const pending = pendingCommit;
	pendingCommit = null;

	const hash = pending?.hash ?? window.location.hash;
	const scrolledToHash = hash ? scrollToHash(hash, { immediate: true }) : false;
	if (!scrolledToHash) {
		jumpTo(pending?.restoreY ?? 0);
	}

	// The new page's cards that aren't part of the morph stay muted too.
	if (morphingSlug) {
		muteOtherStages(morphingSlug);
		if (CARD_PAGES.has(pathname)) liftCardTitle(previous);
	}

	if (pending) {
		pending.resolve();
	} else if (getRoutePhase() === "exit") {
		enterAfterCommit();
	} else {
		setPendingPathname(null);
	}
}

export function isPlainLeftClick(
	event: Pick<
		MouseEvent,
		"button" | "metaKey" | "altKey" | "ctrlKey" | "shiftKey"
	>,
) {
	return (
		event.button === 0 &&
		!event.metaKey &&
		!event.altKey &&
		!event.ctrlKey &&
		!event.shiftKey
	);
}
