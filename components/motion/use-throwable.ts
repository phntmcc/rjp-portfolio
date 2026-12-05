"use client";

import { type RefObject, useEffect, useRef } from "react";

/**
 * Grab, drag and throw for decorative pieces (never content). A piece follows
 * the pointer 1:1 while held, tilting with its speed; on release it keeps its
 * throw, slows with friction and bounces softly off its bounds; once it has
 * settled and been left alone for a moment it floats home on a critically
 * damped spring, so the page always returns to its composed state. A click
 * without a drag spins it once.
 *
 * Transforms only, written as the separate translate / rotate / scale
 * properties on the piece's own wrapper, so they compose with whatever the
 * children animate. One shared rAF loop runs only while something moves.
 * Disabled entirely under reduced motion.
 */

/** Per-frame velocity kept at 60fps (scaled by real frame time). */
const FRICTION = 0.92;
/** Spin decays a little faster than travel. */
const SPIN_FRICTION = 0.9;
/** Share of speed kept when bouncing off an edge. */
const RESTITUTION = 0.4;
/** Below this speed (px/s) a thrown piece counts as settled. */
const SETTLE_SPEED = 24;
/** Quiet time after settling before it floats home. */
const RETURN_DELAY = 1200;
/** Spring stiffness for the trip home: critically damped, ~900ms. */
const RETURN_OMEGA = 7;
/** Release velocity is averaged over the last this-many ms of moves. */
const VELOCITY_WINDOW = 80;
/** Less than this much travel (px) is a click, not a drag. */
const CLICK_SLOP = 4;
const SPIN_DURATION = 700;
const MAX_TILT = 12;
const LIFT_SCALE = 1.06;
const MAX_SPEED = 4200;
const HINT_KEY = "throwable-hinted";
const MOTION_OK = "(prefers-reduced-motion: no-preference)";

type Mode = "rest" | "held" | "flying" | "waiting" | "returning" | "spinning";

type Sample = { t: number; x: number; y: number };

type Body = {
	el: HTMLElement;
	mode: Mode;
	x: number;
	y: number;
	vx: number;
	vy: number;
	rot: number;
	vr: number;
	tilt: number;
	scale: number;
	scaleV: number;
	/** Parent scale: pointer pixels per local pixel. */
	k: number;
	minX: number;
	maxX: number;
	minY: number;
	maxY: number;
	spinStart: number;
	waitTimer: number;
	samples: Sample[];
	dragVx: number;
};

const moving = new Set<Body>();
let frame = 0;
let lastTime = 0;

function clamp(value: number, min: number, max: number) {
	return Math.max(min, Math.min(max, value));
}

/** easeOutBack: a spin that overshoots a touch and settles. */
function overshoot(t: number) {
	const c1 = 1.5;
	const c3 = c1 + 1;
	return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
}

function render(body: Body) {
	const { el } = body;
	el.style.translate = `${body.x.toFixed(2)}px ${body.y.toFixed(2)}px`;
	el.style.rotate = `${(body.rot + body.tilt).toFixed(2)}deg`;
	el.style.scale = body.scale.toFixed(4);
}

function settle(body: Body) {
	body.mode = "rest";
	body.x = body.y = body.vx = body.vy = 0;
	body.rot = body.vr = body.tilt = 0;
	body.scale = 1;
	body.scaleV = 0;
	moving.delete(body);
	const { el } = body;
	el.style.translate = "";
	el.style.rotate = "";
	el.style.scale = "";
	el.removeAttribute("data-throw-active");
}

function springTo(value: number, velocity: number, target: number, dt: number) {
	const accel =
		-RETURN_OMEGA * RETURN_OMEGA * (value - target) -
		2 * RETURN_OMEGA * velocity;
	const v = velocity + accel * dt;
	return [value + v * dt, v] as const;
}

function scheduleReturn(body: Body) {
	body.mode = "waiting";
	moving.delete(body);
	window.clearTimeout(body.waitTimer);
	body.waitTimer = window.setTimeout(() => {
		if (body.mode !== "waiting") return;
		// Take the short way round.
		body.rot = ((((body.rot + body.tilt) % 360) + 540) % 360) - 180;
		body.tilt = 0;
		body.vx = body.vy = body.vr = 0;
		body.mode = "returning";
		moving.add(body);
		kick();
	}, RETURN_DELAY);
}

function update(body: Body, dt: number, now: number) {
	const f60 = dt * 60;

	if (body.mode === "held") {
		const target = clamp(body.dragVx * 0.012, -MAX_TILT, MAX_TILT);
		body.tilt += (target - body.tilt) * (1 - 0.8 ** f60);
		body.dragVx *= 0.85 ** f60;
		body.scale += (LIFT_SCALE - body.scale) * (1 - 0.75 ** f60);
		return;
	}

	if (body.mode === "flying") {
		body.x += body.vx * dt;
		body.y += body.vy * dt;
		body.vx *= FRICTION ** f60;
		body.vy *= FRICTION ** f60;
		body.rot += body.vr * dt;
		body.vr *= SPIN_FRICTION ** f60;
		body.tilt *= 0.85 ** f60;
		body.scale += (1 - body.scale) * (1 - 0.8 ** f60);

		if (body.x < body.minX) {
			body.x = body.minX;
			body.vx = Math.abs(body.vx) * RESTITUTION;
		} else if (body.x > body.maxX) {
			body.x = body.maxX;
			body.vx = -Math.abs(body.vx) * RESTITUTION;
		}
		if (body.y < body.minY) {
			body.y = body.minY;
			body.vy = Math.abs(body.vy) * RESTITUTION;
		} else if (body.y > body.maxY) {
			body.y = body.maxY;
			body.vy = -Math.abs(body.vy) * RESTITUTION;
		}

		if (Math.hypot(body.vx, body.vy) < SETTLE_SPEED && Math.abs(body.vr) < 30) {
			render(body);
			scheduleReturn(body);
		}
		return;
	}

	if (body.mode === "spinning") {
		const t = Math.min(1, (now - body.spinStart) / SPIN_DURATION);
		body.rot = 360 * overshoot(t);
		body.scale = 1 + Math.sin(Math.PI * t) * 0.08;
		if (t >= 1) {
			body.rot = 0;
			body.scale = 1;
			if (Math.abs(body.x) > 0.5 || Math.abs(body.y) > 0.5) {
				body.mode = "returning";
			} else {
				settle(body);
			}
		}
		return;
	}

	if (body.mode === "returning") {
		[body.x, body.vx] = springTo(body.x, body.vx, 0, dt);
		[body.y, body.vy] = springTo(body.y, body.vy, 0, dt);
		[body.rot, body.vr] = springTo(body.rot, body.vr, 0, dt);
		[body.scale, body.scaleV] = springTo(body.scale, body.scaleV, 1, dt);
		const still =
			Math.abs(body.x) < 0.4 &&
			Math.abs(body.y) < 0.4 &&
			Math.abs(body.rot) < 0.3 &&
			Math.hypot(body.vx, body.vy) < 6;
		if (still) settle(body);
	}
}

function step(now: number) {
	const dt = clamp((now - lastTime) / 1000, 0.001, 0.05);
	lastTime = now;
	for (const body of Array.from(moving)) {
		update(body, dt, now);
		if (body.mode !== "rest") render(body);
	}
	frame = moving.size > 0 ? window.requestAnimationFrame(step) : 0;
}

function kick() {
	if (frame) return;
	lastTime = performance.now();
	frame = window.requestAnimationFrame(step);
}

type ThrowableOptions = {
	/** The area it bounces inside; the viewport when omitted. */
	bounds?: () => DOMRect | null;
};

export function useThrowable(
	ref: RefObject<HTMLElement | null>,
	{ bounds }: ThrowableOptions = {},
) {
	const boundsRef = useRef(bounds);
	useEffect(() => {
		boundsRef.current = bounds;
	});

	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const query = window.matchMedia(MOTION_OK);

		const body: Body = {
			el,
			mode: "rest",
			x: 0,
			y: 0,
			vx: 0,
			vy: 0,
			rot: 0,
			vr: 0,
			tilt: 0,
			scale: 1,
			scaleV: 0,
			k: 1,
			minX: 0,
			maxX: 0,
			minY: 0,
			maxY: 0,
			spinStart: 0,
			waitTimer: 0,
			samples: [],
			dragVx: 0,
		};
		let pointerId: number | null = null;
		let grabX = 0;
		let grabY = 0;
		let startX = 0;
		let startY = 0;
		let moved = false;

		const onPointerDown = (event: PointerEvent) => {
			if (!query.matches || pointerId !== null) return;
			if (event.pointerType === "mouse" && event.button !== 0) return;
			event.preventDefault();
			pointerId = event.pointerId;
			el.setPointerCapture(event.pointerId);
			el.classList.remove("throw-hint");
			window.clearTimeout(body.waitTimer);

			const rect = el.getBoundingClientRect();
			if (body.mode === "rest" && el.offsetWidth > 0) {
				body.k = rect.width / el.offsetWidth || 1;
			}
			const k = body.k;
			// Where it would sit at home, in viewport pixels.
			const homeLeft = rect.left - body.x * k;
			const homeTop = rect.top - body.y * k;
			const area = boundsRef.current?.() ?? null;
			const left = area ? area.left : 0;
			const top = area ? area.top : 0;
			const right = area ? area.right : window.innerWidth;
			const bottom = area ? area.bottom : window.innerHeight;
			body.minX = Math.min(0, (left - homeLeft) / k);
			body.maxX = Math.max(0, (right - (homeLeft + rect.width)) / k);
			body.minY = Math.min(0, (top - homeTop) / k);
			body.maxY = Math.max(0, (bottom - (homeTop + rect.height)) / k);

			grabX = event.clientX / k - body.x;
			grabY = event.clientY / k - body.y;
			startX = event.clientX;
			startY = event.clientY;
			moved = false;
			body.samples = [
				{ t: event.timeStamp, x: event.clientX, y: event.clientY },
			];
			body.dragVx = 0;
			body.vx = body.vy = body.vr = 0;
			body.rot = ((body.rot % 360) + 360) % 360;
			if (body.rot > 180) body.rot -= 360;
			body.mode = "held";
			el.setAttribute("data-throw-active", "");
			el.setAttribute("data-throw-held", "");
			moving.add(body);
			kick();
		};

		const onPointerMove = (event: PointerEvent) => {
			if (event.pointerId !== pointerId || body.mode !== "held") return;
			if (
				!moved &&
				Math.hypot(event.clientX - startX, event.clientY - startY) >= CLICK_SLOP
			) {
				moved = true;
			}
			if (!moved) return;
			const k = body.k;
			body.x = clamp(event.clientX / k - grabX, body.minX, body.maxX);
			body.y = clamp(event.clientY / k - grabY, body.minY, body.maxY);
			const samples = body.samples;
			samples.push({ t: event.timeStamp, x: event.clientX, y: event.clientY });
			while (samples.length > 2 && event.timeStamp - samples[0].t > 120) {
				samples.shift();
			}
			const first = samples[0];
			const span = (event.timeStamp - first.t) / 1000;
			if (span > 0) body.dragVx = (event.clientX - first.x) / span / k;
		};

		const release = (event: PointerEvent) => {
			if (event.pointerId !== pointerId) return;
			pointerId = null;
			if (el.hasPointerCapture(event.pointerId)) {
				el.releasePointerCapture(event.pointerId);
			}
			el.removeAttribute("data-throw-held");
			if (body.mode !== "held") return;

			if (!moved) {
				body.mode = "spinning";
				body.spinStart = performance.now();
				body.tilt = 0;
				kick();
				return;
			}

			const now = event.timeStamp;
			const recent = body.samples.filter((s) => now - s.t <= VELOCITY_WINDOW);
			const k = body.k;
			if (recent.length >= 2) {
				const a = recent[0];
				const b = recent[recent.length - 1];
				const span = Math.max(0.008, (b.t - a.t) / 1000);
				body.vx = clamp((b.x - a.x) / span / k, -MAX_SPEED, MAX_SPEED);
				body.vy = clamp((b.y - a.y) / span / k, -MAX_SPEED, MAX_SPEED);
			} else {
				body.vx = body.vy = 0;
			}
			body.vr = clamp(body.vx * 0.18, -720, 720);
			body.mode = "flying";
			kick();
		};

		// The first hover in a session gets a tiny wobble, as a hint.
		const onPointerEnter = (event: PointerEvent) => {
			if (!query.matches || event.pointerType !== "mouse") return;
			if (body.mode !== "rest") return;
			try {
				if (window.sessionStorage.getItem(HINT_KEY)) return;
				window.sessionStorage.setItem(HINT_KEY, "1");
			} catch {
				return;
			}
			el.classList.add("throw-hint");
		};
		const onAnimationEnd = (event: AnimationEvent) => {
			if (event.target === el) el.classList.remove("throw-hint");
		};

		const sync = () => {
			if (query.matches) {
				el.setAttribute("data-throwable", "");
			} else {
				el.removeAttribute("data-throwable");
				window.clearTimeout(body.waitTimer);
				settle(body);
			}
		};
		sync();
		query.addEventListener("change", sync);

		el.addEventListener("pointerdown", onPointerDown);
		el.addEventListener("pointermove", onPointerMove);
		el.addEventListener("pointerup", release);
		el.addEventListener("pointercancel", release);
		el.addEventListener("pointerenter", onPointerEnter);
		el.addEventListener("animationend", onAnimationEnd);
		// Images inside shouldn't start a native drag.
		const onDragStart = (event: DragEvent) => event.preventDefault();
		el.addEventListener("dragstart", onDragStart);

		return () => {
			query.removeEventListener("change", sync);
			el.removeEventListener("pointerdown", onPointerDown);
			el.removeEventListener("pointermove", onPointerMove);
			el.removeEventListener("pointerup", release);
			el.removeEventListener("pointercancel", release);
			el.removeEventListener("pointerenter", onPointerEnter);
			el.removeEventListener("animationend", onAnimationEnd);
			el.removeEventListener("dragstart", onDragStart);
			window.clearTimeout(body.waitTimer);
			settle(body);
			el.removeAttribute("data-throwable");
			if (moving.size === 0 && frame) {
				window.cancelAnimationFrame(frame);
				frame = 0;
			}
		};
	}, [ref]);
}
