"use client";

import {
	type KeyboardEvent,
	type RefObject,
	useEffect,
	useRef,
	useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";

const FINE =
	"(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
/** Velocity kept per frame at 60fps once the rail is let go. */
const FRICTION = 0.94;
const noopSubscribe = () => () => {};

/**
 * Drag-to-scroll for a horizontal, snapping rail: mouse users drag it (with
 * momentum) and a "Drag" pill trails the cursor; touch scrolls natively. A
 * drag never also clicks what's under the pointer. Returns the ref to check
 * in click handlers, the pill (render it), and an arrow-key handler.
 */
export function useDragRail(
	scrollerRef: RefObject<HTMLElement | null>,
	itemSelector: string,
) {
	const pillRef = useRef<HTMLSpanElement>(null);
	const draggedRef = useRef(false);
	const mounted = useSyncExternalStore(
		noopSubscribe,
		() => true,
		() => false,
	);

	// biome-ignore lint/correctness/useExhaustiveDependencies: re-binds once the portalled pill exists.
	useEffect(() => {
		const scroller = scrollerRef.current;
		const pill = pillRef.current;
		if (!scroller || !window.matchMedia(FINE).matches) return;

		let dragging = false;
		let startX = 0;
		let startScroll = 0;
		let lastX = 0;
		let lastT = 0;
		let velocity = 0;
		let glide = 0;

		// The pill eases after the cursor, like the closing's waving hand.
		let follow = 0;
		let x = 0;
		let y = 0;
		let tx = 0;
		let ty = 0;
		let over = false;
		const tick = () => {
			x += (tx - x) * 0.2;
			y += (ty - y) * 0.2;
			if (pill) pill.style.transform = `translate3d(${x}px, ${y}px, 0)`;
			const settled = Math.abs(tx - x) < 0.1 && Math.abs(ty - y) < 0.1;
			follow = over || !settled ? requestAnimationFrame(tick) : 0;
		};

		const stopGlide = () => {
			cancelAnimationFrame(glide);
			glide = 0;
		};
		const snapBack = () => {
			scroller.style.scrollSnapType = "";
		};

		const onEnter = (event: PointerEvent) => {
			if (event.pointerType !== "mouse" || !pill) return;
			over = true;
			x = tx = event.clientX;
			y = ty = event.clientY;
			pill.dataset.on = "";
			if (!follow) follow = requestAnimationFrame(tick);
		};
		const onLeave = () => {
			over = false;
			if (pill) delete pill.dataset.on;
		};

		const onDown = (event: PointerEvent) => {
			if (event.pointerType !== "mouse" || event.button !== 0) return;
			stopGlide();
			dragging = true;
			draggedRef.current = false;
			startX = lastX = event.clientX;
			lastT = event.timeStamp;
			startScroll = scroller.scrollLeft;
			velocity = 0;
			scroller.style.scrollSnapType = "none";
			if (pill) pill.dataset.held = "";
		};
		const onMove = (event: PointerEvent) => {
			tx = event.clientX;
			ty = event.clientY;
			if (!dragging) return;
			const dx = event.clientX - startX;
			// Capture only once it's a real drag, so a plain click still
			// reaches the item underneath.
			if (Math.abs(dx) > 5 && !draggedRef.current) {
				draggedRef.current = true;
				scroller.setPointerCapture(event.pointerId);
			}
			scroller.scrollLeft = startScroll - dx;
			const dt = event.timeStamp - lastT;
			if (dt > 0) {
				velocity = velocity * 0.6 + ((event.clientX - lastX) / dt) * 0.4;
			}
			lastX = event.clientX;
			lastT = event.timeStamp;
		};
		const onUp = (event: PointerEvent) => {
			if (!dragging) return;
			dragging = false;
			if (scroller.hasPointerCapture(event.pointerId)) {
				scroller.releasePointerCapture(event.pointerId);
			}
			if (pill) delete pill.dataset.held;
			// Momentum in px per ms, eased out, then hand back to snapping.
			let v = velocity * 16;
			let last = performance.now();
			const glideStep = (now: number) => {
				const frames = (now - last) / 16.67;
				last = now;
				scroller.scrollLeft -= v * frames;
				v *= FRICTION ** frames;
				if (Math.abs(v) > 0.4) {
					glide = requestAnimationFrame(glideStep);
				} else {
					glide = 0;
					snapBack();
				}
			};
			if (Math.abs(v) > 0.4) {
				glide = requestAnimationFrame(glideStep);
			} else {
				snapBack();
			}
		};
		// A drag shouldn't also open the item under the pointer.
		const onClickCapture = (event: MouseEvent) => {
			if (draggedRef.current) {
				event.preventDefault();
				event.stopPropagation();
				draggedRef.current = false;
			}
		};

		scroller.addEventListener("pointerenter", onEnter);
		scroller.addEventListener("pointerleave", onLeave);
		scroller.addEventListener("pointerdown", onDown);
		scroller.addEventListener("pointermove", onMove);
		scroller.addEventListener("pointerup", onUp);
		scroller.addEventListener("pointercancel", onUp);
		scroller.addEventListener("click", onClickCapture, true);
		return () => {
			stopGlide();
			cancelAnimationFrame(follow);
			scroller.removeEventListener("pointerenter", onEnter);
			scroller.removeEventListener("pointerleave", onLeave);
			scroller.removeEventListener("pointerdown", onDown);
			scroller.removeEventListener("pointermove", onMove);
			scroller.removeEventListener("pointerup", onUp);
			scroller.removeEventListener("pointercancel", onUp);
			scroller.removeEventListener("click", onClickCapture, true);
		};
	}, [mounted, scrollerRef]);

	const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
		if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
		const scroller = scrollerRef.current;
		const first = scroller?.querySelector<HTMLElement>(itemSelector);
		if (!scroller || !first) return;
		event.preventDefault();
		const gap = Number.parseFloat(getComputedStyle(scroller).columnGap) || 24;
		const step = first.offsetWidth + gap;
		scroller.scrollBy({
			left: event.key === "ArrowRight" ? step : -step,
			behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
				? "auto"
				: "smooth",
		});
	};

	const pill = mounted
		? createPortal(
				<span ref={pillRef} aria-hidden className="cs-drag-pill">
					<span className="cs-drag-pill-label">Drag</span>
				</span>,
				document.body,
			)
		: null;

	return { pill, onKeyDown };
}
