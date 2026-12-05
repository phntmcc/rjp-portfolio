"use client";

import { useEffect, useRef } from "react";

const DURATION = 1300;

/**
 * A decimal that counts up from zero the first time it scrolls into view,
 * keeping its decimal places the whole way ("0.00" to "4.85"). Rendered
 * final on the server and under reduced motion.
 */
export function GpaCount({ value }: { value: string }) {
	const ref = useRef<HTMLSpanElement>(null);

	useEffect(() => {
		const element = ref.current;
		const target = Number.parseFloat(value);
		if (!element || Number.isNaN(target)) return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

		const places = value.split(".")[1]?.length ?? 0;
		let frame = 0;
		element.textContent = (0).toFixed(places);

		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;
				observer.disconnect();
				const start = performance.now();
				const tick = (now: number) => {
					const progress = Math.min(1, (now - start) / DURATION);
					const eased = 1 - (1 - progress) ** 4;
					element.textContent = (target * eased).toFixed(places);
					if (progress < 1) frame = requestAnimationFrame(tick);
				};
				frame = requestAnimationFrame(tick);
			},
			{ threshold: 0.6 },
		);
		observer.observe(element);
		return () => {
			observer.disconnect();
			cancelAnimationFrame(frame);
			element.textContent = value;
		};
	}, [value]);

	return (
		<span ref={ref} className="tabular">
			{value}
		</span>
	);
}
