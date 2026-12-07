"use client";

import Image from "next/image";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { aboutContent, type TripStop } from "@/content/about";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { scrollToElement, scrollToY } from "@/lib/scroll";
import {
	LABEL_SIDES,
	MAP_HEIGHT,
	MAP_WIDTH,
	pointAt,
	ROUTE_FRACTIONS,
	ROUTE_PATH,
	ROUTE_POINTS,
} from "./trip-geometry";

const { label, body, start, stops, arrived, end } = aboutContent.trip;
const COUNT = stops.length;
/** One beat of scroll per stop, plus one for the end card. */
const PHASES = COUNT + 1;
/** How much of each beat the line spends driving; the rest it waits. */
const DRIVE = 0.6;
/** Where in a stop's beat a jump lands: arrived, card settled. */
const SETTLED = 0.8;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const easeInOut = (t: number) =>
	t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

function stopLabel(stop: TripStop) {
	return `Stop ${stop.n}, ${stop.city}, ${stop.state}, ${stop.day}, ${stop.time}`;
}

/** The charge as a tiny battery that fills from arrival to departure. */
function Chip({ chip }: { chip: TripStop["chip"] }) {
	if (typeof chip === "string") {
		return <span className="ab-chip ab-chip-text">{chip}</span>;
	}
	const [from, to] = chip;
	return (
		<span
			className="ab-chip tabular"
			style={{ "--from": `${from}%`, "--to": `${to}%` } as CSSProperties}
		>
			<span aria-hidden className="ab-batt">
				<span className="ab-batt-fill" />
			</span>
			<span className="sr-only">Charged from </span>
			{from}%<span aria-hidden> → </span>
			<span className="sr-only"> to </span>
			{to}%
		</span>
	);
}

function StopCard({ stop, active }: { stop: TripStop; active: boolean }) {
	return (
		<article
			className="ab-card"
			data-active={active ? "" : undefined}
			aria-hidden={!active}
		>
			<div className="ab-card-photo">
				<Image
					src={stop.photo.src}
					alt={stop.photo.alt}
					width={stop.photo.width}
					height={stop.photo.height}
					sizes="(min-width: 1800px) 260px, 200px"
					className="block h-full w-full object-cover"
				/>
			</div>
			<div className="ab-card-body">
				<p className="ab-card-kicker font-mono">Stop {stop.n}</p>
				<h4 className="ab-card-city font-display">
					{stop.city}, {stop.state}
				</h4>
				<p className="ab-card-time tabular">
					{stop.day} · {stop.time}
				</p>
				<Chip chip={stop.chip} />
			</div>
		</article>
	);
}

function EndCard({ active }: { active: boolean }) {
	return (
		<article
			className="ab-card ab-card-end"
			data-active={active ? "" : undefined}
			aria-hidden={!active}
		>
			<div className="ab-card-photo">
				<Image
					src={end.photo.src}
					alt={end.photo.alt}
					width={end.photo.width}
					height={end.photo.height}
					sizes="(min-width: 1800px) 260px, 200px"
					className="block h-full w-full object-cover"
				/>
			</div>
			<div className="ab-card-body">
				<p className="ab-card-kicker font-mono">Austin, TX</p>
				<p className="ab-card-city ab-card-worth font-display">{end.caption}</p>
			</div>
		</article>
	);
}

/**
 * Toronto to Austin. On wide screens the section pins while you scroll: the
 * line draws itself stop by stop, each dot lights as the line reaches it and
 * the card on the left swaps to that charger. The dots are buttons that jump
 * to their stop. On smaller screens, and with reduced motion, it is a
 * timeline whose rail fills as you scroll.
 */
export function RoadTrip() {
	const sectionRef = useRef<HTMLElement>(null);
	const lineRef = useRef<SVGPathElement>(null);
	const headRef = useRef<SVGGElement>(null);
	const listRef = useRef<HTMLOListElement>(null);
	const reduce = useReducedMotion();
	// 1 to COUNT for a stop's card, PHASES for the end card.
	const [scrolledActive, setActive] = useState(1);
	const [scrolledReached, setReached] = useState(0);
	const active = reduce ? PHASES : scrolledActive;
	const reached = reduce ? COUNT : scrolledReached;

	useEffect(() => {
		const section = sectionRef.current;
		const list = listRef.current;
		if (!section || !list) return;
		const wide = window.matchMedia("(min-width: 1024px)");
		const rows = Array.from(
			list.querySelectorAll<HTMLElement>("[data-trip-row]"),
		);

		if (reduce) {
			lineRef.current?.style.setProperty("stroke-dashoffset", "0");
			return;
		}

		let frame = 0;
		const update = () => {
			frame = 0;
			if (wide.matches) {
				const rect = section.getBoundingClientRect();
				const travel = section.offsetHeight - window.innerHeight;
				const s = clamp(-rect.top / Math.max(1, travel)) * PHASES;
				const leg = Math.min(COUNT, Math.floor(s) + 1);
				const local = s >= COUNT ? 1 : clamp((s - (leg - 1)) / DRIVE);
				const from = ROUTE_FRACTIONS[leg - 1];
				const to = ROUTE_FRACTIONS[leg];
				const fraction = from + (to - from) * easeInOut(local);
				lineRef.current?.style.setProperty(
					"stroke-dashoffset",
					String(1 - fraction),
				);
				const head = pointAt(fraction);
				headRef.current?.setAttribute(
					"transform",
					`translate(${head.x.toFixed(1)} ${head.y.toFixed(1)})`,
				);
				setActive(s >= COUNT ? PHASES : leg);
				setReached(Math.min(COUNT, Math.floor(s - DRIVE) + 1));
				return;
			}
			// The rail fills to just past the middle of the screen.
			const rect = list.getBoundingClientRect();
			const fill = Math.min(
				rect.height,
				Math.max(0, window.innerHeight * 0.62 - rect.top),
			);
			list.style.setProperty("--fill", `${fill}px`);
			for (const row of rows) {
				const lit = row.offsetTop + 18 <= fill;
				if (lit !== row.hasAttribute("data-reached")) {
					row.toggleAttribute("data-reached", lit);
				}
			}
		};
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};

		update();
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", schedule);
		wide.addEventListener("change", schedule);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("resize", schedule);
			wide.removeEventListener("change", schedule);
		};
	}, [reduce]);

	/** Scroll to where a stop's card has settled in. */
	const jumpTo = (n: number) => {
		const section = sectionRef.current;
		if (!section) return;
		if (reduce) {
			const row = document.getElementById(`trip-stop-${n}`);
			if (row) scrollToElement(row);
			return;
		}
		const travel = section.offsetHeight - window.innerHeight;
		const top = section.getBoundingClientRect().top + window.scrollY;
		scrollToY(top + ((n - 1 + SETTLED) / PHASES) * travel + 1);
	};

	const done = reached >= COUNT;

	return (
		<section
			ref={sectionRef}
			aria-labelledby="ab-trip-title"
			className="ab-sub ab-trip"
			style={{ "--phases": PHASES } as CSSProperties}
		>
			<div className="ab-trip-stage">
				<div className="ab-trip-text">
					<Reveal as="h3" id="ab-trip-title" className="ab-kicker font-mono">
						{label}
					</Reveal>
					<Reveal as="p" delay={0.06} className="ab-copy">
						{body}
					</Reveal>
					<div className="ab-cards">
						{stops.map((stop) => (
							<StopCard key={stop.n} stop={stop} active={active === stop.n} />
						))}
						<EndCard active={active === PHASES} />
					</div>
				</div>

				<div
					className="ab-map"
					data-done={done ? "" : undefined}
					style={
						{
							aspectRatio: `${MAP_WIDTH} / ${MAP_HEIGHT}`,
							"--map-ratio": MAP_WIDTH / MAP_HEIGHT,
						} as CSSProperties
					}
				>
					<svg
						viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
						aria-hidden
						className="ab-map-svg"
					>
						<title>Route</title>
						<path d={ROUTE_PATH} className="ab-map-ghost" />
						<path
							ref={lineRef}
							d={ROUTE_PATH}
							pathLength={1}
							className="ab-map-line"
						/>
						<g
							ref={headRef}
							className="ab-map-head"
							transform={`translate(${ROUTE_POINTS[0].x} ${ROUTE_POINTS[0].y})`}
						>
							<circle r="9" className="ab-map-head-halo" />
							<circle r="4.5" />
						</g>
					</svg>
					<ol className="ab-map-stops" aria-label="Stops on the route">
						{[start, ...stops].map((place, index) => {
							const point = ROUTE_POINTS[index];
							const isStop = index > 0;
							const lit = !isStop || index <= reached;
							return (
								<li
									key={place.city}
									className="ab-map-stop"
									data-side={LABEL_SIDES[index]}
									data-lit={lit ? "" : undefined}
									data-current={isStop && index === active ? "" : undefined}
									style={{
										left: `${(point.x / MAP_WIDTH) * 100}%`,
										top: `${(point.y / MAP_HEIGHT) * 100}%`,
									}}
								>
									{isStop ? (
										<button
											type="button"
											className="ab-map-dot"
											aria-label={stopLabel(place as TripStop)}
											aria-current={index === active ? "step" : undefined}
											onClick={() => jumpTo(index)}
											onFocus={(event) => {
												if (event.currentTarget.matches(":focus-visible")) {
													jumpTo(index);
												}
											}}
										>
											<span aria-hidden className="ab-map-label">
												{place.city}
											</span>
										</button>
									) : (
										<span className="ab-map-dot ab-map-start">
											<span className="ab-map-label">
												{place.city}
												<span className="sr-only">, the start</span>
											</span>
										</span>
									)}
									{index === COUNT ? (
										<span aria-hidden className="ab-map-flag font-display">
											{arrived}
										</span>
									) : null}
								</li>
							);
						})}
					</ol>
				</div>
			</div>

			<ol ref={listRef} className="ab-trip-list" aria-label="The road trip">
				<li data-trip-row className="ab-stop ab-stop-start">
					<p className="ab-stop-city font-display">
						{start.city}, {start.state}
					</p>
					<p className="ab-stop-time">The start</p>
				</li>
				{stops.map((stop) => (
					<li
						key={stop.n}
						id={`trip-stop-${stop.n}`}
						data-trip-row
						className="ab-stop"
					>
						<div className="ab-stop-photo">
							<Image
								src={stop.photo.src}
								alt={stop.photo.alt}
								width={stop.photo.width}
								height={stop.photo.height}
								sizes="(min-width: 768px) 180px, 120px"
								className="block h-full w-full object-cover"
							/>
						</div>
						<div className="ab-stop-body">
							<p className="ab-card-kicker font-mono">Stop {stop.n}</p>
							<h4 className="ab-stop-city font-display">
								{stop.city}, {stop.state}
							</h4>
							<p className="ab-stop-time tabular">
								{stop.day} · {stop.time}
							</p>
							<Chip chip={stop.chip} />
						</div>
					</li>
				))}
				<li data-trip-row className="ab-stop ab-stop-end">
					<div className="ab-stop-photo">
						<Image
							src={end.photo.src}
							alt={end.photo.alt}
							width={end.photo.width}
							height={end.photo.height}
							sizes="(min-width: 768px) 320px, 70vw"
							className="block h-full w-full object-cover"
						/>
					</div>
					<p className="ab-stop-city ab-card-worth font-display">
						{end.caption}
					</p>
				</li>
			</ol>
		</section>
	);
}
