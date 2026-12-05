"use client";

import { useRef } from "react";
import { useScrollFrame } from "@/hooks/use-scroll-subscription";

/**
 * A 2px line in the page accent along the bottom inner edge of the frosted
 * nav pill, filling with reading progress (scaleX, transform only).
 */
export function NavProgress() {
	const ref = useRef<HTMLSpanElement>(null);

	useScrollFrame(() => {
		const line = ref.current;
		if (!line) return;
		const max = document.documentElement.scrollHeight - window.innerHeight;
		const progress =
			max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
		line.style.scale = `${progress.toFixed(4)} 1`;
	});

	return <span ref={ref} aria-hidden className="nav-progress" />;
}
