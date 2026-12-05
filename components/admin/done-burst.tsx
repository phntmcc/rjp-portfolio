"use client";

import type { CSSProperties } from "react";
import { StarGlyph } from "@/components/home/star-glyph";
import { MarkLogo } from "@/components/layout/mark-logo";

const COLORS = ["#10b981", "#ff7a59", "#e9b949", "#141414"] as const;
const COUNT = 9;

type Bit = {
	kind: "mark" | "star";
	color: string;
	dx: number;
	dy: number;
	rot: number;
	scale: number;
};

/** Repeatable jitter (0-1), so server and client render the same burst. */
function jitter(seed: number) {
	const value = Math.sin(seed * 12.9898) * 43758.5453;
	return value - Math.floor(value);
}

const BITS: Bit[] = Array.from({ length: COUNT }, (_, index) => {
	// A fan thrown upward, a little uneven so it doesn't look stamped.
	const angle =
		-Math.PI / 2 +
		((index / (COUNT - 1)) * 2 - 1) * 1.15 +
		(jitter(index + 1) - 0.5) * 0.25;
	const distance = 46 + jitter(index + 11) * 40;
	return {
		kind: index % 3 === 1 ? "mark" : "star",
		color: COLORS[index % COLORS.length],
		dx: Math.cos(angle) * distance * 1.3,
		dy: Math.sin(angle) * distance,
		rot: (jitter(index + 21) - 0.5) * 300,
		scale: 0.6 + jitter(index + 31) * 0.45,
	};
});

/**
 * The "all done" flourish: a small fan of stars and RP marks flung from the
 * heading once, using the copy-email confetti (hidden under reduced motion).
 */
export function DoneBurst() {
	return (
		<span aria-hidden className="confetti adm-burst">
			{BITS.map((bit, index) => (
				<span
					// biome-ignore lint/suspicious/noArrayIndexKey: a fixed set made once.
					key={index}
					className="confetti-bit"
					style={
						{
							"--dx": `${bit.dx.toFixed(1)}px`,
							"--dy": `${bit.dy.toFixed(1)}px`,
							"--rot": `${bit.rot.toFixed(0)}deg`,
							"--s": bit.scale.toFixed(2),
							animationDelay: `${index * 18}ms`,
							color: bit.color,
						} as CSSProperties
					}
				>
					{bit.kind === "mark" ? (
						<MarkLogo className="size-full" color={bit.color} />
					) : (
						<StarGlyph className="size-full" />
					)}
				</span>
			))}
		</span>
	);
}
