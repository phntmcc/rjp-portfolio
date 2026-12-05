"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import type { CaseStudySwatch } from "@/content/case-studies/types";

/** A gradient's stops as a soft, lit card, like the project paints them. */
function fill({ hex, paint }: CaseStudySwatch) {
	if (paint) return paint;
	if (typeof hex === "string") return hex;
	const [a, b, c] = hex;
	return `radial-gradient(80% 70% at 0% 0%, ${a} 0%, transparent 65%), radial-gradient(90% 80% at 100% 100%, ${c ?? b} 0%, transparent 70%), linear-gradient(150deg, ${hex.join(", ")})`;
}

/**
 * One colour of the palette. A click copies its hex (a gradient copies all
 * its stops) and a small "Copied" pops out of the swatch.
 */
export function PaletteSwatch({
	swatch,
	index,
}: {
	swatch: CaseStudySwatch;
	index: number;
}) {
	const [copied, setCopied] = useState(0);
	const timer = useRef(0);
	const hexes = typeof swatch.hex === "string" ? [swatch.hex] : swatch.hex;
	const text = hexes.join(" ");

	useEffect(() => () => window.clearTimeout(timer.current), []);

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(text);
		} catch {
			return;
		}
		// A new key each time, so a second click pops again.
		setCopied((count) => count + 1);
		window.clearTimeout(timer.current);
		timer.current = window.setTimeout(() => setCopied(0), 1400);
	};

	return (
		<li
			className="cs-swatch"
			style={{ "--tilt": `${index % 2 ? 1.2 : -1.2}deg` } as CSSProperties}
		>
			<button
				type="button"
				onClick={copy}
				className="cs-swatch-chip"
				data-dark={swatch.dark ? "" : undefined}
				style={{ background: fill(swatch) }}
				aria-label={`${swatch.name}, ${text}. Copy`}
			>
				<span aria-hidden className="cs-swatch-copy">
					Copy
				</span>
				{copied ? (
					<span key={copied} aria-hidden className="cs-swatch-pop">
						Copied
					</span>
				) : null}
			</button>
			<span className="cs-swatch-name font-display">{swatch.name}</span>
			<span className="cs-swatch-hex">
				{hexes.map((hex) => (
					<span key={hex}>{hex}</span>
				))}
			</span>
			<span className="cs-swatch-role">{swatch.role}</span>
			<span aria-live="polite" className="sr-only">
				{copied ? `${text} copied` : ""}
			</span>
		</li>
	);
}
