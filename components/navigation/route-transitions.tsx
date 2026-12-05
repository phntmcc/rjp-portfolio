"use client";

import { usePathname, useRouter } from "next/navigation";
import { use, useEffect, useLayoutEffect } from "react";
import {
	getCommitGate,
	getCommittedPathname,
	handlePopState,
	handleRouteCommit,
	isPlainLeftClick,
	navigateWithTransition,
} from "@/components/navigation/transition-routing";

/**
 * Mounted once in the root layout. Routes every same-origin link click through
 * `navigateWithTransition`, wraps Back/Forward the same way, and reports each
 * committed pathname so scroll is set before the new page shows.
 */
export function RouteTransitions() {
	const pathname = usePathname();
	const router = useRouter();

	// Hold the new route's commit until the old page has been captured (a
	// morph) or has mostly left (a page transition).
	const gate = getCommitGate();
	const committed = getCommittedPathname();
	if (gate && committed !== null && committed !== pathname) {
		use(gate);
	}

	useLayoutEffect(() => {
		handleRouteCommit(pathname);
	}, [pathname]);

	useEffect(() => {
		window.history.scrollRestoration = "manual";

		const onClick = (event: MouseEvent) => {
			if (event.defaultPrevented || !isPlainLeftClick(event)) return;
			const target = event.target;
			if (!(target instanceof Element)) return;
			const anchor = target.closest("a[href]");
			if (!(anchor instanceof HTMLAnchorElement)) return;
			if (anchor.target && anchor.target !== "_self") return;
			if (anchor.hasAttribute("download")) return;
			if (anchor.dataset.noTransition === "true") return;

			const href = anchor.getAttribute("href");
			if (!href || href.startsWith("mailto:") || href.startsWith("tel:")) {
				return;
			}

			const url = new URL(anchor.href, window.location.href);
			if (url.origin !== window.location.origin) return;
			// Route handlers and files are not app pages.
			if (
				url.pathname.startsWith("/api/") ||
				/\.[a-z0-9]+$/i.test(url.pathname)
			) {
				return;
			}

			event.preventDefault();
			const direction =
				anchor.dataset.transitionDirection === "backward"
					? "backward"
					: "forward";
			navigateWithTransition(
				router,
				`${url.pathname}${url.search}${url.hash}`,
				{ direction },
			);
		};

		document.addEventListener("click", onClick, true);
		window.addEventListener("popstate", handlePopState);
		return () => {
			document.removeEventListener("click", onClick, true);
			window.removeEventListener("popstate", handlePopState);
		};
	}, [router]);

	return null;
}
