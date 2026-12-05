import { CaseStudyMediaRail } from "@/components/case-study/case-study-media-rail";
import { SectionHeading } from "@/components/case-study/section-heading";
import { Reveal } from "@/components/motion/reveal";
import type { CaseStudyMediaSection } from "@/content/case-studies/types";

export function MediaSection({ section }: { section: CaseStudyMediaSection }) {
	if (section.items.length === 0) return null;

	return (
		<section id={`sec-${section.id}`} className="cs-section">
			<Reveal className="cs-col">
				<SectionHeading>{section.label}</SectionHeading>
				{section.caption ? <p className="cs-lead">{section.caption}</p> : null}
			</Reveal>
			<Reveal delay={0.06}>
				<CaseStudyMediaRail images={section.items} label={section.label} />
			</Reveal>
		</section>
	);
}
