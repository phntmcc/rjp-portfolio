"use client";

import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { TextRoll } from "@/components/ui/text-roll";
import { aboutContent } from "@/content/about";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { ArrowRight } from "./arrow-right";

const { title, stops, link } = aboutContent.career;
const LAST = stops.length - 1;

/**
 * The career as a route, in the road trip's language: a thin line that
 * draws as it scrolls in, a dot per stop. Across on wide screens, down on
 * phones. The line under the route follows the newest stop the line has
 * reached, until you hover, focus or tap a stop to read its own.
 */
export function CareerRoute() {
	const routeRef = useRef<HTMLDivElement>(null);
	const reduce = useReducedMotion();
	const [scrolled, setReached] = useState(-1);
	const reached = reduce ? LAST : scrolled;
	const [picked, setPicked] = useState<number | null>(null);
	const active = picked ?? Math.max(0, reached);

	useEffect(() => {
		const route = routeRef.current;
		if (!route) return;
		if (reduce) {
			route.style.setProperty("--route", "1");
			return;
		}
		let frame = 0;
		const update = () => {
			frame = 0;
			const rect = route.getBoundingClientRect();
			const vh = window.innerHeight;
			// Starts as the route clears the bottom, done by a third of the way up.
			const progress = Math.min(
				1,
				Math.max(0, (vh * 0.92 - rect.top) / (vh * 0.5)),
			);
			route.style.setProperty("--route", progress.toFixed(3));
			setReached(progress > 0 ? Math.floor(progress * LAST + 0.001) : -1);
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

	const at = (index: number) => (index + 0.5) / stops.length;

	return (
		<section aria-labelledby="ab-career-title" className="ab-section ab-career">
			<Reveal as="h2" id="ab-career-title" className="ab-kicker font-mono">
				{title}
			</Reveal>
			<div
				ref={routeRef}
				className="ab-route"
				style={{ "--count": stops.length } as CSSProperties}
			>
				<div aria-hidden className="ab-route-track">
					<span className="ab-route-fill" />
				</div>
				<ol className="ab-route-stops">
					{stops.map((stop, index) => (
						<li
							key={stop.name}
							className="ab-route-stop"
							data-lit={index <= reached ? "" : undefined}
							data-active={index === active ? "" : undefined}
						>
							<button
								type="button"
								className="ab-route-dot"
								onPointerEnter={(event) => {
									if (event.pointerType === "mouse") setPicked(index);
								}}
								onFocus={() => setPicked(index)}
								onClick={() => setPicked(index)}
							>
								<span className="ab-route-year font-mono tabular">
									{stop.year}
								</span>
								<span className="ab-route-name font-display">{stop.name}</span>
								<span className="sr-only">: {stop.line}</span>
							</button>
							<p aria-hidden className="ab-route-line">
								{stop.line}
							</p>
						</li>
					))}
				</ol>
				<p
					aria-hidden
					className="ab-route-panel"
					style={{ "--at": at(active) } as CSSProperties}
				>
					<span key={active} className="ab-route-panel-text">
						{stops[active].line}
					</span>
				</p>
			</div>
			<Reveal className="ab-route-more">
				<Link href={link.href} className="pg-btn roll-trigger">
					<TextRoll>{link.label}</TextRoll>
					<ArrowRight />
				</Link>
			</Reveal>
		</section>
	);
}
