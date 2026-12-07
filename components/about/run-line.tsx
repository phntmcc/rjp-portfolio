"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { aboutContent } from "@/content/about";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

const { label, body, bib, km, marks } = aboutContent.running;

const reducedMotion = () =>
	window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A race bib pinned at its top corners. It swings when it scrolls in, when
 * you point at it and when you tap it, like a bib catching the wind.
 */
function Bib() {
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const element = ref.current;
		if (!element || reducedMotion()) return;
		const swing = () => {
			element.removeAttribute("data-swing");
			// Restarts the animation if it's already running.
			void element.offsetWidth;
			element.setAttribute("data-swing", "");
		};
		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;
				observer.disconnect();
				swing();
			},
			{ rootMargin: "0px 0px -25% 0px" },
		);
		observer.observe(element);
		element.addEventListener("pointerenter", swing);
		element.addEventListener("click", swing);
		const done = () => element.removeAttribute("data-swing");
		element.addEventListener("animationend", done);
		return () => {
			observer.disconnect();
			element.removeEventListener("pointerenter", swing);
			element.removeEventListener("click", swing);
			element.removeEventListener("animationend", done);
		};
	}, []);

	return (
		<div ref={ref} aria-hidden className="ab-bib">
			<span className="ab-bib-pin" data-side="l" />
			<span className="ab-bib-pin" data-side="r" />
			<span className="ab-bib-band font-mono">
				<span>{bib.event}</span>
				<span>{bib.year}</span>
			</span>
			<span className="ab-bib-number font-display tabular">
				{bib.number}
				<span className="ab-bib-unit">km</span>
			</span>
			<span className="ab-bib-foot font-mono">
				<span>{bib.name}</span>
				<span>{bib.city}</span>
			</span>
		</div>
	);
}

/**
 * The distance as a line that fills as you scroll, with a km marker every
 * 5 km that lights as the runner passes it and a live count at the head.
 */
function KmLine() {
	const ref = useRef<HTMLDivElement>(null);
	const reduce = useReducedMotion();
	const [scrolled, setRun] = useState(0);
	const run = reduce ? 1 : scrolled;

	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		if (reduce) return;
		let frame = 0;
		const update = () => {
			frame = 0;
			const rect = element.getBoundingClientRect();
			const vh = window.innerHeight;
			// Empty as it comes up the screen, finished just above the middle.
			const progress = Math.min(
				1,
				Math.max(0, (vh * 0.92 - rect.top) / (vh * 0.5)),
			);
			setRun(progress);
		};
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		update();
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", schedule);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("resize", schedule);
		};
	}, [reduce]);

	const done = run >= 1;
	const count = (run * km).toFixed(1);

	return (
		<div
			ref={ref}
			aria-hidden
			className="ab-km"
			data-done={done ? "" : undefined}
			style={{ "--run": run.toFixed(4) } as CSSProperties}
		>
			<span className="ab-km-track">
				<span className="ab-km-fill" />
				{marks.map((mark) => (
					<span
						key={mark}
						className="ab-km-mark"
						data-passed={run * km >= mark ? "" : undefined}
						style={{ "--at": mark / km } as CSSProperties}
					>
						<span className="ab-km-mark-label font-mono tabular">{mark}</span>
					</span>
				))}
				<span className="ab-km-head">
					<span className="ab-km-count font-mono tabular">
						{done ? "Finish" : `${count} km`}
					</span>
				</span>
			</span>
		</div>
	);
}

/** Running: the line of copy, a race bib, and the distance to cover. */
export function RunLine() {
	return (
		<section aria-labelledby="ab-run-title" className="ab-sub ab-run">
			<div className="ab-sub-text">
				<Reveal as="h3" id="ab-run-title" className="ab-kicker font-mono">
					{label}
				</Reveal>
				<Reveal as="p" delay={0.06} className="ab-copy">
					{body}
				</Reveal>
			</div>
			<Reveal delay={0.1} className="ab-run-stage">
				<Bib />
				<KmLine />
			</Reveal>
		</section>
	);
}
