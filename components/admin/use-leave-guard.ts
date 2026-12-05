"use client";

import { useEffect } from "react";

const MESSAGE = "Photos are still uploading. Leave anyway and they'll stop.";

/**
 * While `active`, asks before the page goes away: the browser's own prompt
 * for reloads, closing the tab and typed URLs, and a confirm for in-site
 * links, which navigate client-side and never fire `beforeunload`.
 */
export function useLeaveGuard(active: boolean) {
	useEffect(() => {
		if (!active) return;

		const onBeforeUnload = (event: BeforeUnloadEvent) => {
			event.preventDefault();
			// Older browsers only prompt when returnValue is set.
			event.returnValue = "";
		};

		// Capture on window runs before React's handlers (and the route
		// transitions) on the document, so a "stay" stops the navigation.
		const onClick = (event: MouseEvent) => {
			if (event.defaultPrevented || event.button !== 0) return;
			if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
				return;
			const anchor = (event.target as Element | null)?.closest?.("a[href]");
			if (!(anchor instanceof HTMLAnchorElement)) return;
			if (anchor.target && anchor.target !== "_self") return;
			if (anchor.hasAttribute("download")) return;
			const url = new URL(anchor.href, window.location.href);
			if (url.origin !== window.location.origin) return;
			if (url.pathname === window.location.pathname && url.hash) return;
			if (window.confirm(MESSAGE)) return;
			event.preventDefault();
			event.stopPropagation();
		};

		window.addEventListener("beforeunload", onBeforeUnload);
		window.addEventListener("click", onClick, true);
		return () => {
			window.removeEventListener("beforeunload", onBeforeUnload);
			window.removeEventListener("click", onClick, true);
		};
	}, [active]);
}
