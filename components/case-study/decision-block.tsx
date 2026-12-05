import type { CSSProperties } from "react";
import { CaseStudyLightboxImage } from "@/components/case-study/case-study-lightbox-image";
import { Reveal } from "@/components/motion/reveal";
import type { CaseStudyDecision } from "@/content/case-studies/types";

const FALLBACK = {
	landscape: { width: 2048, height: 1463 },
	portrait: { width: 1463, height: 2048 },
} as const;

type DecisionBlockProps = {
	decision: CaseStudyDecision;
	/** Position among the chapters, for alternating sides and tilts. */
	order: number;
	/** The sticky note's colour. */
	note: "yellow" | "pastel";
};

/**
 * One decision as a chapter: a tilted accent number sticker, the title, the
 * call as a lead and the why as body, with the tradeoff on a taped sticky
 * note. Short landscape images sit beside the text on wide screens
 * (alternating sides); very wide ones run full width underneath.
 */
export function DecisionBlock({ decision, order, note }: DecisionBlockProps) {
	const image = decision.image;
	const orientation = image?.orientation ?? "landscape";
	const width = image?.width ?? FALLBACK[orientation].width;
	const height = image?.height ?? FALLBACK[orientation].height;
	const ratio = width / height;
	const layout = !image ? "note" : ratio >= 2 ? "stack" : "split";
	const flip = order % 2 === 1;

	const tradeoff = decision.tradeoff ? (
		<aside
			className="cs-note"
			data-tone={note}
			style={{ rotate: `${flip ? 1.6 : -1.8}deg` }}
		>
			<span aria-hidden className="fl-tape" />
			<p>{decision.tradeoff}</p>
		</aside>
	) : null;

	return (
		<Reveal
			as="article"
			className="cs-decision"
			data-layout={layout}
			data-flip={flip ? "" : undefined}
		>
			<div className="cs-decision-text">
				<span
					aria-hidden
					className="cs-num"
					style={{ "--tilt": `${flip ? 8 : -8}deg` } as CSSProperties}
				>
					{decision.num}
				</span>
				<h3 className="cs-decision-title font-display">{decision.title}</h3>
				<p className="cs-call">{decision.call}</p>
				<p className="cs-why">{decision.why}</p>
				{layout !== "note" ? tradeoff : null}
			</div>
			{layout === "note" ? (
				<div className="cs-decision-side">{tradeoff}</div>
			) : null}
			{image ? (
				<div className="cs-decision-media">
					<CaseStudyLightboxImage
						src={image.src}
						alt={image.alt}
						width={width}
						height={height}
					/>
				</div>
			) : null}
		</Reveal>
	);
}
