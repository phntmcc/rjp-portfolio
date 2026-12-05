import { CountUp } from "@/components/case-study/count-up";
import { SectionHeading } from "@/components/case-study/section-heading";
import { Reveal } from "@/components/motion/reveal";
import type { CaseStudyOutcomeSection } from "@/content/case-studies/types";

type OutcomeSectionProps = {
	section: CaseStudyOutcomeSection;
	live: boolean;
};

export function OutcomeSection({ section, live }: OutcomeSectionProps) {
	const metrics = section.metrics ?? [];

	return (
		<section id={`sec-${section.id}`} className="cs-section">
			<Reveal className="cs-col">
				<SectionHeading>{section.label}</SectionHeading>
			</Reveal>

			{metrics.length > 0 ? (
				<ul className="cs-mid cs-outcome">
					{metrics.map((metric, index) => (
						<Reveal
							as="li"
							key={metric.label}
							delay={index * 0.07}
							className="cs-outcome-card"
						>
							<CountUp
								value={metric.value}
								delay={0.15 + index * 0.1}
								className="cs-outcome-value font-display"
							/>
							<span className="cs-outcome-label">{metric.label}</span>
						</Reveal>
					))}
				</ul>
			) : null}

			{section.quote ? (
				<Reveal as="figure" className="cs-col cs-quote">
					<blockquote className="font-display">
						&ldquo;{section.quote.text}&rdquo;
					</blockquote>
					<figcaption>{section.quote.attribution}</figcaption>
				</Reveal>
			) : null}

			<Reveal as="p" className="cs-col cs-shipped font-display">
				{live ? <span aria-hidden className="cs-live-dot" /> : null}
				{/* A no-break space before each dot keeps it on the end of a line,
				   never at the start of the next one. */}
				<span>{section.shipped.replaceAll(" · ", " · ")}</span>
			</Reveal>
		</section>
	);
}
