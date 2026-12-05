import { DecisionBlock } from "@/components/case-study/decision-block";
import { SectionHeading } from "@/components/case-study/section-heading";
import { Reveal } from "@/components/motion/reveal";
import type { CaseStudyDecisionsSection } from "@/content/case-studies/types";

type DecisionsSectionProps = {
	section: CaseStudyDecisionsSection;
	note: "yellow" | "pastel";
};

export function DecisionsSection({ section, note }: DecisionsSectionProps) {
	return (
		<section id={`sec-${section.id}`} className="cs-section">
			<Reveal className="cs-col">
				<SectionHeading>{section.label}</SectionHeading>
			</Reveal>
			<div className="cs-decisions">
				{section.items.map((decision, index) => (
					<DecisionBlock
						key={decision.n}
						decision={decision}
						order={index}
						note={note}
					/>
				))}
			</div>
		</section>
	);
}
