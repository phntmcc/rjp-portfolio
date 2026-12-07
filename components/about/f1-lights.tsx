"use client";

import {
	type KeyboardEvent,
	type PointerEvent,
	useEffect,
	useRef,
	useState,
	useSyncExternalStore,
} from "react";
import { Reveal } from "@/components/motion/reveal";
import { aboutContent } from "@/content/about";

const { label, body, game } = aboutContent.f1;
const LIGHTS = 5;
const BEST_KEY = "rp-about-f1-best";
/** A result can't be cleared by the same burst of taps that made it. */
const COOLDOWN = 600;

type Phase = "idle" | "lights" | "go" | "result" | "jump";

/** The stored best only changes from this component, so nothing to watch. */
const noChanges = () => () => {};

function readBest() {
	try {
		const value = Number(window.localStorage.getItem(BEST_KEY));
		return Number.isFinite(value) && value > 0 ? value : null;
	} catch {
		return null;
	}
}

/**
 * Lights out. Five lights come on a second apart, hold for one to three
 * seconds, then go out: press as soon as they do. Pressing early is a jump
 * start. The best time is kept on this device.
 */
export function F1Lights() {
	const padRef = useRef<HTMLButtonElement>(null);
	const timers = useRef<number[]>([]);
	const goAt = useRef(0);
	const doneAt = useRef(0);
	const [phase, setPhase] = useState<Phase>("idle");
	const [lit, setLit] = useState(0);
	const [time, setTime] = useState<number | null>(null);
	const storedBest = useSyncExternalStore(noChanges, readBest, () => null);
	const [newBest, setBest] = useState<number | null>(null);
	const best = newBest ?? storedBest;
	const [said, setSaid] = useState("");

	useEffect(() => {
		const pending = timers.current;
		return () => {
			for (const id of pending) window.clearTimeout(id);
		};
	}, []);

	const clearTimers = () => {
		for (const id of timers.current) window.clearTimeout(id);
		timers.current = [];
	};

	const later = (fn: () => void, ms: number) => {
		timers.current.push(window.setTimeout(fn, ms));
	};

	const start = () => {
		clearTimers();
		setPhase("lights");
		setLit(0);
		setTime(null);
		setSaid("Lights coming on. Press when they go out.");
		padRef.current?.focus({ preventScroll: true });
		for (let n = 1; n <= LIGHTS; n++) {
			later(() => setLit(n), n * 1000);
		}
		const hold = 1000 + Math.random() * 2000;
		later(
			() => {
				setLit(0);
				setPhase("go");
				// Timed from the frame the lights go out in.
				requestAnimationFrame(() => {
					goAt.current = performance.now();
				});
			},
			LIGHTS * 1000 + hold,
		);
	};

	const press = () => {
		const now = performance.now();
		if (phase === "lights") {
			clearTimers();
			setLit(0);
			setPhase("jump");
			doneAt.current = now;
			setSaid(`${game.jump}. Press to try again.`);
			return;
		}
		if (phase === "go") {
			if (!goAt.current) return;
			const ms = Math.max(1, Math.round(now - goAt.current));
			goAt.current = 0;
			doneAt.current = now;
			setTime(ms);
			setPhase("result");
			const record = best === null || ms < best ? ms : best;
			if (record !== best) {
				setBest(record);
				try {
					window.localStorage.setItem(BEST_KEY, String(record));
				} catch {
					// Private mode: the best just lasts this visit.
				}
			}
			setSaid(`${ms} milliseconds. Best: ${record} milliseconds.`);
			return;
		}
		if (phase !== "idle" && now - doneAt.current < COOLDOWN) return;
		start();
	};

	const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
		if (event.button !== 0) return;
		press();
	};

	const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
		if (event.key !== " " && event.key !== "Enter") return;
		event.preventDefault();
		if (!event.repeat) press();
	};

	let prompt: string = game.start;
	if (phase === "lights" || phase === "go") prompt = game.wait;
	if (phase === "result") prompt = `${time} ms`;
	if (phase === "jump") prompt = game.jump;
	const again = phase === "result" || phase === "jump";

	return (
		<section aria-labelledby="ab-f1-title" className="ab-sub ab-f1">
			<div className="ab-sub-text">
				<Reveal as="h3" id="ab-f1-title" className="ab-kicker font-mono">
					{label}
				</Reveal>
				<Reveal as="p" delay={0.06} className="ab-copy">
					{body}
				</Reveal>
			</div>

			<Reveal className="ab-game">
				<p className="ab-game-title font-display">{game.title}</p>
				<button
					ref={padRef}
					type="button"
					className="ab-game-pad"
					data-phase={phase}
					onPointerDown={onPointerDown}
					onKeyDown={onKeyDown}
					onKeyUp={(event) => {
						if (event.key === " ") event.preventDefault();
					}}
					onClick={(event) => {
						// Pointer and keys are handled above; this catches a screen
						// reader that only sends a click.
						if (event.detail === 0) press();
					}}
				>
					<span aria-hidden className="ab-lights">
						{Array.from({ length: LIGHTS }, (_, n) => (
							<span
								// biome-ignore lint/suspicious/noArrayIndexKey: the lights never reorder.
								key={n}
								className="ab-light"
								data-on={n < lit ? "" : undefined}
							/>
						))}
					</span>
					<span className="ab-game-prompt font-display tabular">{prompt}</span>
					{again ? (
						<span className="ab-game-again font-mono">{game.again}</span>
					) : null}
				</button>
				<p className="ab-game-meta font-mono tabular">
					<span>{best === null ? game.noBest : `Best: ${best} ms`}</span>
					<span>{game.context}</span>
				</p>
				<p aria-live="polite" className="sr-only">
					{said}
				</p>
			</Reveal>
		</section>
	);
}
