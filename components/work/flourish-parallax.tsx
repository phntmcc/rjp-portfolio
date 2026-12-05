"use client";

import { useEffect, useRef } from "react";

const MAX_SHIFT = 6;
const QUERY =
	"(hover: hover) and (pointer: fine) and (min-width: 1200px) and (prefers-reduced-motion: no-preference)";

/**
 * Leans the card's stickers toward the cursor while it's over the card: up
 * to 6px, eased each frame, written as --fx/--fy on the card (transform only).
 */
export function FlourishParallax() {
	const ref = useRef<HTMLSpanElement>(null);

	useEffect(() => {
		const tile = ref.current?.closest<HTMLElement>(".work-tile");
		if (!tile || !window.matchMedia(QUERY).matches) return;

		let frame = 0;
		let x = 0;
		let y = 0;
		let targetX = 0;
		let targetY = 0;

		const tick = () => {
			x += (targetX - x) * 0.14;
			y += (targetY - y) * 0.14;
			tile.style.setProperty("--fx", `${x.toFixed(2)}px`);
			tile.style.setProperty("--fy", `${y.toFixed(2)}px`);
			if (Math.abs(targetX - x) > 0.05 || Math.abs(targetY - y) > 0.05) {
				frame = requestAnimationFrame(tick);
			} else {
				frame = 0;
			}
		};
		const kick = () => {
			if (!frame) frame = requestAnimationFrame(tick);
		};

		const onMove = (event: PointerEvent) => {
			const rect = tile.getBoundingClientRect();
			const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
			const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
			targetX = Math.max(-1, Math.min(1, nx)) * MAX_SHIFT;
			targetY = Math.max(-1, Math.min(1, ny)) * MAX_SHIFT;
			kick();
		};
		const onLeave = () => {
			targetX = 0;
			targetY = 0;
			kick();
		};

		tile.addEventListener("pointermove", onMove);
		tile.addEventListener("pointerleave", onLeave);
		return () => {
			cancelAnimationFrame(frame);
			tile.removeEventListener("pointermove", onMove);
			tile.removeEventListener("pointerleave", onLeave);
		};
	}, []);

	return <span ref={ref} hidden />;
}
