"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useSiteOverlays } from "@/components/nav/site-overlays";
import { TextRoll } from "@/components/ui/text-roll";

const MAGNET = 0.22;
const MAGNET_MAX = 8;
const noopSubscribe = () => () => {};

const QUERY =
	"(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/**
 * "Say hi": opens the contact modal. On a fine pointer it leans toward the
 * cursor (up to 8px), its label rolls up for a copy rising from below, and
 * a waving hand trails the cursor while it's over the button.
 */
export function SayHiMagnet({ label }: { label: string }) {
	const { openContact } = useSiteOverlays();
	const buttonRef = useRef<HTMLButtonElement>(null);
	const waveRef = useRef<HTMLSpanElement>(null);
	// The hand lives on <body>: the entrance animation on the buttons' row
	// would otherwise become its containing block and offset it.
	const mounted = useSyncExternalStore(
		noopSubscribe,
		() => true,
		() => false,
	);
	const portalTarget = mounted ? document.body : null;

	// biome-ignore lint/correctness/useExhaustiveDependencies: re-binds once the portalled hand exists.
	useEffect(() => {
		const button = buttonRef.current;
		const wave = waveRef.current;
		if (!button || !wave || !window.matchMedia(QUERY).matches) return;

		let frame = 0;
		let x = 0;
		let y = 0;
		let targetX = 0;
		let targetY = 0;
		let active = false;
		let stillTimer = 0;

		const tick = () => {
			x += (targetX - x) * 0.2;
			y += (targetY - y) * 0.2;
			wave.style.transform = `translate3d(${x + 16}px, ${y - 40}px, 0)`;
			const settled =
				Math.abs(targetX - x) < 0.1 && Math.abs(targetY - y) < 0.1;
			frame = active || !settled ? requestAnimationFrame(tick) : 0;
		};

		const onEnter = (event: PointerEvent) => {
			active = true;
			x = targetX = event.clientX;
			y = targetY = event.clientY;
			wave.dataset.on = "";
			if (!frame) frame = requestAnimationFrame(tick);
		};
		const onMove = (event: PointerEvent) => {
			targetX = event.clientX;
			targetY = event.clientY;
			const rect = button.getBoundingClientRect();
			const clamp = (value: number) =>
				Math.max(-MAGNET_MAX, Math.min(MAGNET_MAX, value));
			const dx = clamp((event.clientX - (rect.left + rect.width / 2)) * MAGNET);
			const dy = clamp((event.clientY - (rect.top + rect.height / 2)) * MAGNET);
			button.style.translate = `${dx}px ${dy}px`;
			wave.dataset.moving = "";
			window.clearTimeout(stillTimer);
			stillTimer = window.setTimeout(() => {
				delete wave.dataset.moving;
			}, 260);
		};
		const onLeave = () => {
			active = false;
			delete wave.dataset.on;
			delete wave.dataset.moving;
			button.style.translate = "";
		};

		button.addEventListener("pointerenter", onEnter);
		button.addEventListener("pointermove", onMove);
		button.addEventListener("pointerleave", onLeave);
		return () => {
			cancelAnimationFrame(frame);
			window.clearTimeout(stillTimer);
			button.removeEventListener("pointerenter", onEnter);
			button.removeEventListener("pointermove", onMove);
			button.removeEventListener("pointerleave", onLeave);
		};
	}, [portalTarget]);

	return (
		<>
			<button
				ref={buttonRef}
				type="button"
				onClick={openContact}
				aria-haspopup="dialog"
				className="nav-item closing-btn closing-btn-primary roll-trigger"
			>
				<TextRoll>{label}</TextRoll>
			</button>
			{portalTarget
				? createPortal(
						<span ref={waveRef} aria-hidden className="wave-follower">
							<span className="wave-follower-hand">👋</span>
						</span>,
						portalTarget,
					)
				: null}
		</>
	);
}
