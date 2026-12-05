import { CaseStudyMediaFrame } from "@/components/case-study/case-study-media";
import { SectionHeading } from "@/components/case-study/section-heading";
import { Reveal } from "@/components/motion/reveal";
import type { CaseStudyFeaturesSection } from "@/content/case-studies/types";

export function FeaturesSection({
	section,
}: {
	section: CaseStudyFeaturesSection;
}) {
	const display = section.display ?? "rows";

	return (
		<section id={`sec-${section.id}`} className="cs-section">
			<Reveal className="cs-col">
				<SectionHeading>{section.label}</SectionHeading>
				{section.intro ? <p className="cs-lead">{section.intro}</p> : null}
			</Reveal>

			{display === "trio" ? (
				<ul className="cs-wide cs-trio">
					{section.items.map((item, index) => (
						<Reveal
							as="li"
							key={item.title}
							delay={index * 0.07}
							className="cs-trio-item"
						>
							{item.media ? (
								<CaseStudyMediaFrame
									media={item.media}
									className="cs-frame-tall"
								/>
							) : null}
							<h3 className="cs-sub font-display">{item.title}</h3>
							<p className="cs-sub-body">{item.body}</p>
						</Reveal>
					))}
				</ul>
			) : (
				<div className="cs-wide cs-rows">
					{section.items.map((item, index) => (
						<Reveal
							key={item.title}
							className="cs-row"
							data-flip={index % 2 === 1 ? "" : undefined}
							data-portrait={
								item.media?.orientation === "portrait" ? "" : undefined
							}
						>
							<div className="cs-row-text">
								<h3 className="cs-sub font-display">{item.title}</h3>
								<p className="cs-sub-body">{item.body}</p>
							</div>
							{item.media ? (
								<div className="cs-row-media">
									<CaseStudyMediaFrame media={item.media} />
								</div>
							) : null}
						</Reveal>
					))}
				</div>
			)}
		</section>
	);
}
