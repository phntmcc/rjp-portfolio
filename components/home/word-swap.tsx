"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

export type SwapWord = {
	word: string;
	/** Pill fill (the project's accent). */
	fill: string;
	/** Readable text colour on that fill. */
	text: string;
	thumbSrc: string;
};

const INTERVAL_MS = 2400;

/**
 * The cycling word in the hero: each word sits in a pill of its project's
 * accent, sized to that word. The word slides up and out as the next rises
 * in while the pill eases to the new width, so the centred line glides with
 * it. Hovering pauses it and pops a tilted thumbnail of that project beside
 * the pill. Purely visual (the heading has an sr-only sentence).
 */
export function WordSwap({
	words,
	trailing = "",
}: {
	words: readonly SwapWord[];
	/** Punctuation that follows the pill. */
	trailing?: string;
}) {
	const reducedMotion = useReducedMotion();
	const [{ index, previous }, setCycle] = useState<{
		index: number;
		previous: number | null;
	}>({ index: 0, previous: null });
	const [paused, setPaused] = useState(false);
	const [widths, setWidths] = useState<number[]>([]);
	const measureRefs = useRef<(HTMLSpanElement | null)[]>([]);

	// Measure every word with the pill's padding, so the width can ease.
	useLayoutEffect(() => {
		const measure = () => {
			setWidths(
				measureRefs.current.map(
					(element) => element?.getBoundingClientRect().width ?? 0,
				),
			);
		};
		measure();
		document.fonts?.ready.then(measure).catch(() => {});
		window.addEventListener("resize", measure);
		return () => window.removeEventListener("resize", measure);
	}, []);

	useEffect(() => {
		if (reducedMotion || paused || words.length < 2) return;
		const timer = window.setInterval(() => {
			setCycle((cycle) => ({
				index: (cycle.index + 1) % words.length,
				previous: cycle.index,
			}));
		}, INTERVAL_MS);
		return () => window.clearInterval(timer);
	}, [reducedMotion, paused, words.length]);

	const current = words[index];
	const width = widths[index];

	return (
		<span
			className="word-swap"
			onPointerEnter={() => setPaused(true)}
			onPointerLeave={() => setPaused(false)}
		>
			{/* Off-flow copies of every word, measured for the pill's width. */}
			{words.map((item, wordIndex) => (
				<span
					key={item.word}
					ref={(element) => {
						measureRefs.current[wordIndex] = element;
					}}
					className="word-swap-measure"
				>
					{item.word}
				</span>
			))}

			<span
				className="word-swap-pill"
				style={{
					backgroundColor: current.fill,
					color: current.text,
					width: width ? `${width}px` : undefined,
				}}
			>
				{/* Gives the pill the first word's natural width before measuring,
				    so the first paint is already the right size. */}
				<span className="word-swap-sizer">{words[0].word}</span>
				{words.map((item, wordIndex) => (
					<span
						key={item.word}
						className="word-swap-word"
						data-state={
							wordIndex === index
								? "in"
								: wordIndex === previous
									? "out"
									: "wait"
						}
					>
						{item.word}
					</span>
				))}
			</span>
			{trailing}
			<span className="word-swap-thumb">
				{words.map((item, wordIndex) => (
					<span
						key={item.word}
						className="word-swap-thumb-img absolute inset-0"
						data-active={wordIndex === index ? "" : undefined}
					>
						<Image
							src={item.thumbSrc}
							alt=""
							fill
							sizes="280px"
							className="object-cover"
						/>
					</span>
				))}
			</span>
		</span>
	);
}
