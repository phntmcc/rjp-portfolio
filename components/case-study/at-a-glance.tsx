import { ArrowUpRight } from "lucide-react";
import { CountUp } from "@/components/case-study/count-up";
import { Reveal } from "@/components/motion/reveal";
import { getCaseStudyRoleTags } from "@/content/case-studies";
import type { CaseStudy } from "@/content/case-studies/types";

/**
 * Straight under the stage, for the skim: three big outcome numbers, the
 * roles as soft pills (plus the live site), and one quiet sentence. The row
 * arrives as the last beat of the stage's entrance, and its numbers count only
 * once it has settled.
 */
export function AtAGlance({ caseStudy }: { caseStudy: CaseStudy }) {
	const outcome = caseStudy.sections.find(
		(section) => section.type === "outcome",
	);
	const metrics = outcome?.type === "outcome" ? (outcome.metrics ?? []) : [];
	const roles = getCaseStudyRoleTags(caseStudy.slug);

	return (
		<section aria-label="At a glance" className="cs-glance" data-entrance>
			{metrics.length > 0 ? (
				<Reveal as="ul" className="cs-glance-stats">
					{metrics.slice(0, 3).map((metric, index) => (
						<li key={metric.label} className="cs-glance-stat">
							<CountUp
								value={metric.value}
								delay={index * 0.09}
								className="cs-glance-value font-display"
							/>
							<span className="cs-glance-label">
								{metric.short ?? metric.label}
							</span>
						</li>
					))}
				</Reveal>
			) : null}

			<Reveal delay={0.08} className="cs-glance-pills">
				<ul className="contents">
					{roles.map((role) => (
						<li key={role} className="cs-pill">
							{role}
						</li>
					))}
				</ul>
				{caseStudy.liveUrl ? (
					<a
						href={caseStudy.liveUrl}
						target="_blank"
						rel="noopener noreferrer"
						className="cs-pill cs-pill-ink"
					>
						Visit live site
						<ArrowUpRight
							aria-hidden
							strokeWidth={2}
							className="nudge-arrow nudge-arrow-diag size-[18px]"
						/>
					</a>
				) : null}
			</Reveal>

			<Reveal delay={0.14} as="p" className="cs-glance-sentence">
				{caseStudy.metaSentence}
			</Reveal>
		</section>
	);
}
