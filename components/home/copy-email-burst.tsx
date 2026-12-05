"use client";

import {
	type CSSProperties,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import { StarGlyph } from "@/components/home/star-glyph";
import { MarkLogo } from "@/components/layout/mark-logo";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

type Particle = {
	id: number;
	kind: "mark" | "star";
	color: string;
	dx: number;
	dy: number;
	rot: number;
	scale: number;
};

type Burst = { id: number; particles: Particle[] };

const COLORS = ["#10b981", "#ff7a59", "#0052ff", "#141414"] as const;
const COUNT = 10;
const BURST_MS = 760;
const COPIED_MS = 1800;

function makeParticles(): Particle[] {
	return Array.from({ length: COUNT }, (_, index) => {
		// Spread round the button, biased upward.
		const angle =
			(index / COUNT) * Math.PI * 2 + (Math.random() - 0.5) * 0.5 - Math.PI / 2;
		const distance = 56 + Math.random() * 58;
		return {
			id: index,
			kind: index % 3 === 0 ? "mark" : "star",
			color: COLORS[index % COLORS.length],
			dx: Math.cos(angle) * distance * 1.25,
			dy: Math.sin(angle) * distance - 18,
			rot: (Math.random() - 0.5) * 360,
			scale: 0.75 + Math.random() * 0.5,
		};
	});
}

/**
 * "Copy email": copies the address, flips to "Copied!" for a moment and
 * bursts a little confetti of RP marks and stars from the button. Under
 * reduced motion it just copies and announces it.
 */
export function CopyEmailBurst({
	email,
	label,
}: {
	email: string;
	label: string;
}) {
	const reducedMotion = useReducedMotion();
	const [copied, setCopied] = useState(false);
	const [bursts, setBursts] = useState<Burst[]>([]);
	const copiedTimer = useRef<number | null>(null);
	const burstId = useRef(0);

	useEffect(
		() => () => {
			if (copiedTimer.current !== null)
				window.clearTimeout(copiedTimer.current);
		},
		[],
	);

	const copy = useCallback(async () => {
		try {
			await navigator.clipboard.writeText(email);
		} catch {
			window.location.href = `mailto:${email}`;
			return;
		}
		setCopied(true);
		if (copiedTimer.current !== null) window.clearTimeout(copiedTimer.current);
		copiedTimer.current = window.setTimeout(() => setCopied(false), COPIED_MS);

		if (reducedMotion) return;
		burstId.current += 1;
		const id = burstId.current;
		setBursts((current) => [...current, { id, particles: makeParticles() }]);
		window.setTimeout(() => {
			setBursts((current) => current.filter((burst) => burst.id !== id));
		}, BURST_MS + 60);
	}, [email, reducedMotion]);

	return (
		<span className="relative inline-flex">
			<button
				type="button"
				onClick={copy}
				aria-label={copied ? "Email copied" : `Copy email address ${email}`}
				data-copied={copied ? "" : undefined}
				className="nav-item closing-btn copy-btn relative overflow-hidden"
			>
				<span className="copy-btn-idle">{label}</span>
				<span
					aria-hidden
					className="copy-btn-done absolute inset-0 grid place-items-center"
				>
					Copied!
				</span>
			</button>
			<span aria-hidden className="confetti">
				{bursts.flatMap((burst) =>
					burst.particles.map((particle) => (
						<span
							key={`${burst.id}-${particle.id}`}
							className="confetti-bit"
							style={
								{
									"--dx": `${particle.dx.toFixed(1)}px`,
									"--dy": `${particle.dy.toFixed(1)}px`,
									"--rot": `${particle.rot.toFixed(0)}deg`,
									"--s": particle.scale.toFixed(2),
									color: particle.color,
								} as CSSProperties
							}
						>
							{particle.kind === "mark" ? (
								<MarkLogo className="size-full" color={particle.color} />
							) : (
								<StarGlyph className="size-full" />
							)}
						</span>
					)),
				)}
			</span>
			<span aria-live="polite" className="sr-only">
				{copied ? "Copied" : ""}
			</span>
		</span>
	);
}
