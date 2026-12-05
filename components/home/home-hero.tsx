import type { CSSProperties } from "react";
import { PortraitPill } from "@/components/home/portrait-pill";
import { StarGlyph } from "@/components/home/star-glyph";
import { type SwapWord, WordSwap } from "@/components/home/word-swap";
import { MarkLogo } from "@/components/layout/mark-logo";
import { Throwable } from "@/components/motion/throwable";
import { getCaseStudyBySlug } from "@/content/case-studies";
import { homeContent } from "@/content/home";
import { readableOn } from "@/lib/color";

const PEACH = "#ff7a59";

function getSwapWords(): SwapWord[] {
	return homeContent.intro.words.flatMap(({ word, slug }) => {
		const caseStudy = getCaseStudyBySlug(slug);
		if (!caseStudy?.accent) return [];
		return [
			{
				word,
				fill: caseStudy.accent,
				text: readableOn(caseStudy.accent),
				thumbSrc: caseStudy.hero.src,
			},
		];
	});
}

function Word({ children, i }: { children: string; i: number }) {
	return (
		<span className="hero-word" style={{ "--i": i } as CSSProperties}>
			{children}
		</span>
	);
}

/**
 * The home hero: two giant centred lines, "Hi, I'm (portrait) Robbie." and
 * "I design (brands / products / websites).", with a star and the RP mark
 * attached to the lines, then one short subtitle.
 */
export function HomeHero() {
	const { greeting, name, lead, staticWords, subtitle } = homeContent.intro;
	const words = getSwapWords();
	const greetingWords = greeting.split(" ");

	return (
		<section aria-labelledby="hero-heading" className="px-4 pb-20 md:pb-32">
			<h1
				id="hero-heading"
				className="hero-title font-display pt-32 pb-12 text-ink md:pt-48"
			>
				<span className="sr-only">
					{greeting} {name.replace(".", "")}. {lead} {staticWords}.
				</span>
				<span aria-hidden className="hero-line">
					{greetingWords.map((word, index) => (
						<span key={word}>
							<Word i={index}>{word}</Word>{" "}
						</span>
					))}
					<PortraitPill />
					<Word i={greetingWords.length}>{name}</Word>
					<span className="hero-star">
						<Throwable className="size-full">
							<StarGlyph
								className="hero-star-glyph size-full"
								color="var(--accent)"
							/>
						</Throwable>
					</span>
				</span>
				<span aria-hidden className="hero-line">
					<Word i={greetingWords.length + 1}>{lead}</Word>{" "}
					<span
						className="hero-word hero-swap-live"
						style={{ "--i": greetingWords.length + 2 } as CSSProperties}
					>
						<WordSwap words={words} />
					</span>
					<span className="hero-swap-static">{staticWords}.</span>
					<span className="hero-mark">
						<Throwable className="size-full">
							<MarkLogo className="hero-mark-glyph size-full" color={PEACH} />
						</Throwable>
					</span>
				</span>
			</h1>

			<p
				className="hero-sub enter-soft mx-auto max-w-[65ch] text-center text-ink-muted"
				style={{ "--i": greetingWords.length + 3 } as CSSProperties}
			>
				{subtitle}
			</p>
		</section>
	);
}
