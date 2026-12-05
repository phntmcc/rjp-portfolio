"use client";

import { useEffect, useRef } from "react";

const DURATION = 1100;
const NUMBER = /(\d[\d,]*)/;

/** Never wait on an entrance longer than this. */
const ENTRANCE_TIMEOUT = 6000;

/**
 * Calls `run` once the closest `[data-entrance]` ancestor has finished its own
 * entrance animations (paused ones, waiting out a view transition, included),
 * straight away when there is none. Returns a cancel function.
 */
function afterEntrance(element: HTMLElement, run: () => void) {
	const host = element.closest<HTMLElement>("[data-entrance]");
	let done = false;
	const finish = () => {
		if (done) return;
		done = true;
		window.clearTimeout(timeout);
		run();
	};
	const timeout = window.setTimeout(finish, ENTRANCE_TIMEOUT);
	const animations = host?.getAnimations() ?? [];
	Promise.allSettled(animations.map((animation) => animation.finished)).then(
		finish,
	);
	return () => {
		done = true;
		window.clearTimeout(timeout);
	};
}

function format(value: number, template: string) {
	return template.includes(",") ? value.toLocaleString("en-US") : String(value);
}

type CountUpProps = {
	value: string;
	className?: string;
	/** Seconds to wait once in view, for staggering a row. */
	delay?: number;
};

/**
 * A metric value that counts up the first time it comes into view (and, inside
 * an entrance, only once that has settled): every
 * number in it counts from zero (so a range counts both ends), and values
 * without numbers fade up instead. Rendered final on the server and under
 * reduced motion.
 */
export function CountUp({ value, className, delay = 0 }: CountUpProps) {
	const ref = useRef<HTMLSpanElement>(null);

	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

		const parts = value.split(NUMBER);
		const numeric = parts.length > 1;
		let frame = 0;
		let timer = 0;

		if (numeric) {
			element.textContent = parts
				.map((part, index) => (index % 2 ? format(0, part) : part))
				.join("");
		} else {
			element.dataset.count = "pending";
		}

		const run = () => {
			if (!numeric) {
				element.dataset.count = "in";
				return;
			}
			const targets = parts.map((part, index) =>
				index % 2 ? Number.parseInt(part.replace(/,/g, ""), 10) : 0,
			);
			const start = performance.now();
			const tick = (now: number) => {
				const progress = Math.min(1, (now - start) / DURATION);
				const eased = 1 - (1 - progress) ** 3;
				element.textContent = parts
					.map((part, index) =>
						index % 2 ? format(Math.round(targets[index] * eased), part) : part,
					)
					.join("");
				if (progress < 1) frame = requestAnimationFrame(tick);
			};
			frame = requestAnimationFrame(tick);
		};

		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;
				observer.disconnect();
				timer = window.setTimeout(run, delay * 1000);
			},
			{ rootMargin: "0px 0px -10% 0px" },
		);
		const cancelWait = afterEntrance(element, () => observer.observe(element));

		return () => {
			cancelWait();
			observer.disconnect();
			cancelAnimationFrame(frame);
			window.clearTimeout(timer);
			element.textContent = value;
			delete element.dataset.count;
		};
	}, [value, delay]);

	return (
		<span className={className}>
			<span className="sr-only">{value}</span>
			<span ref={ref} aria-hidden className="cs-count">
				{value}
			</span>
		</span>
	);
}
