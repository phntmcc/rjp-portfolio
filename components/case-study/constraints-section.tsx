import { SectionHeading } from "@/components/case-study/section-heading";
import { Reveal } from "@/components/motion/reveal";
import {
	type FlourishSetId,
	FlourishSticker,
	flourishIds,
} from "@/components/work/work-flourishes";
import type { CaseStudyConstraintsSection } from "@/content/case-studies/types";

type ConstraintsSectionProps = {
	section: CaseStudyConstraintsSection;
	/** Whose stickers pop out of the cards on hover. */
	stickers: FlourishSetId;
};

export function ConstraintsSection({
	section,
	stickers,
}: ConstraintsSectionProps) {
	if (section.items.length === 0) return null;
	const ids = flourishIds(stickers);

	return (
		<section id={`sec-${section.id}`} className="cs-section">
			<Reveal className="cs-col">
				<SectionHeading>{section.label}</SectionHeading>
				{section.intro ? <p className="cs-lead">{section.intro}</p> : null}
			</Reveal>
			<ul className="cs-mid cs-cards">
				{section.items.map((constraint, index) => (
					<Reveal
						as="li"
						key={constraint.label}
						delay={index * 0.07}
						className="cs-card"
					>
						<span
							aria-hidden
							className="cs-card-sticker"
							style={{ rotate: `${index % 2 ? 10 : -10}deg` }}
						>
							<FlourishSticker id={ids[index % ids.length] ?? ""} />
						</span>
						<h3 className="cs-card-title font-display">{constraint.label}</h3>
						<p className="cs-card-value">{constraint.value}</p>
						<p className="cs-card-then">
							<span aria-hidden>→ </span>
							{constraint.consequence}
						</p>
					</Reveal>
				))}
			</ul>
		</section>
	);
}
