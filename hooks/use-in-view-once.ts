"use client";

import { type RefObject, useEffect, useState } from "react";

/**
 * True from the first time the element is meaningfully on screen. Starts
 * true under reduced motion, so nothing waits to appear.
 */
export function useInViewOnce(
	ref: RefObject<Element | null>,
	{ threshold = 0.25, rootMargin = "0px 0px -8% 0px" } = {},
) {
	const [inView, setInView] = useState(false);

	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					setInView(true);
					observer.disconnect();
				}
			},
			{ threshold, rootMargin },
		);
		observer.observe(element);
		return () => observer.disconnect();
	}, [ref, threshold, rootMargin]);

	return inView;
}
