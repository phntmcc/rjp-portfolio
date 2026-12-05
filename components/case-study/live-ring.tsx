"use client";

import { useEffect, useId, useMemo, useRef } from "react";

const SIZE = 400;
const C = SIZE / 2;
/** Where the bars start, just off the button. */
const INNER = 82;
/** The resting lengths swing between these. */
const REST_MIN = 20;
const REST_MAX = 70;
/** How far a loud moment pushes them. */
const LOUD = 60;

/** A fixed, uneven resting pattern, so the ring reads as a voice, not a dial. */
function restLength(index: number) {
	const wave =
		Math.sin(index * 1.7) * 0.5 +
		Math.sin(index * 0.63 + 1.2) * 0.35 +
		Math.sin(index * 3.1) * 0.15;
	return REST_MIN + ((wave + 1) / 2) * (REST_MAX - REST_MIN);
}

function point(angle: number, radius: number) {
	return {
		x: Math.round((C + Math.cos(angle) * radius) * 100) / 100,
		y: Math.round((C + Math.sin(angle) * radius) * 100) / 100,
	};
}

/**
 * ScopeGuard's recording ring, rebuilt live: a blue stop button inside 32
 * radial bars. In the app the bars follow the mic level; here they follow
 * the cursor (or a finger), louder the faster it moves, and settle back when
 * it stops. The button swells a touch and glows with the level, as in the
 * app. Still under reduced motion.
 */
export function LiveRing({ bars, label }: { bars: number; label: string }) {
	const rootRef = useRef<HTMLDivElement>(null);
	const lineRefs = useRef<(SVGLineElement | null)[]>([]);
	const buttonRef = useRef<SVGGElement>(null);
	const glowRef = useRef<SVGCircleElement>(null);
	const glowId = useId();
	const angles = useMemo(
		() =>
			Array.from(
				{ length: bars },
				(_, index) => (index / bars) * Math.PI * 2 - Math.PI / 2,
			),
		[bars],
	);

	useEffect(() => {
		const root = rootRef.current;
		if (!root) return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

		let frame = 0;
		let level = 0;
		let lastX = 0;
		let lastY = 0;
		let lastT = 0;
		const current = angles.map((_, index) => restLength(index));
		const phase = angles.map((_, index) => index * 2.399);

		const draw = (now: number) => {
			let busy = level > 0.002;
			level *= 0.93;
			const t = now / 1000;
			angles.forEach((angle, index) => {
				const jitter =
					0.55 + 0.45 * Math.sin(t * (5 + (index % 5)) + phase[index]);
				const target = restLength(index) + level * LOUD * jitter;
				current[index] += (target - current[index]) * 0.35;
				if (Math.abs(target - current[index]) > 0.05) busy = true;
				const end = point(angle, INNER + current[index]);
				const line = lineRefs.current[index];
				if (line) {
					line.setAttribute("x2", end.x.toFixed(2));
					line.setAttribute("y2", end.y.toFixed(2));
				}
			});
			const swell = 1 + Math.min(level, 1) * 0.05;
			buttonRef.current?.setAttribute(
				"transform",
				`translate(${C} ${C}) scale(${swell.toFixed(4)}) translate(${-C} ${-C})`,
			);
			glowRef.current?.setAttribute(
				"opacity",
				(0.15 + Math.min(level, 1) * 0.85).toFixed(3),
			);
			frame = busy ? requestAnimationFrame(draw) : 0;
		};

		const onMove = (event: PointerEvent) => {
			const dt = event.timeStamp - lastT;
			if (lastT && dt > 0 && dt < 120) {
				const speed =
					Math.hypot(event.clientX - lastX, event.clientY - lastY) / dt;
				level = Math.min(1.4, level + speed * 0.09);
			}
			lastX = event.clientX;
			lastY = event.clientY;
			lastT = event.timeStamp;
			if (!frame) frame = requestAnimationFrame(draw);
		};
		const onLeave = () => {
			lastT = 0;
		};

		root.addEventListener("pointermove", onMove);
		root.addEventListener("pointerleave", onLeave);
		return () => {
			cancelAnimationFrame(frame);
			root.removeEventListener("pointermove", onMove);
			root.removeEventListener("pointerleave", onLeave);
		};
	}, [angles]);

	return (
		<div ref={rootRef} className="cs-ring">
			<svg
				viewBox={`0 0 ${SIZE} ${SIZE}`}
				role="img"
				aria-label={label}
				className="cs-ring-svg"
			>
				<defs>
					<filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
						<feGaussianBlur stdDeviation="18" />
					</filter>
				</defs>
				<g className="cs-ring-bars">
					{angles.map((angle, index) => {
						const start = point(angle, INNER);
						const end = point(angle, INNER + restLength(index));
						return (
							<line
								// biome-ignore lint/suspicious/noArrayIndexKey: the bars are fixed and never reorder.
								key={index}
								ref={(node) => {
									lineRefs.current[index] = node;
								}}
								x1={start.x}
								y1={start.y}
								x2={end.x}
								y2={end.y}
							/>
						);
					})}
				</g>
				<circle
					ref={glowRef}
					cx={C}
					cy={C}
					r={66}
					opacity={0.15}
					className="cs-ring-glow"
					filter={`url(#${glowId})`}
				/>
				<g ref={buttonRef}>
					<circle cx={C} cy={C} r={58} className="cs-ring-button" />
					<rect
						x={C - 17}
						y={C - 17}
						width={34}
						height={34}
						rx={5}
						className="cs-ring-stop"
					/>
				</g>
			</svg>
		</div>
	);
}
