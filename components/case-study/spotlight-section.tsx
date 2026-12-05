"use client";

import { type CSSProperties, useRef } from "react";
import { CaseStudyMediaFrame } from "@/components/case-study/case-study-media";
import { CountUp } from "@/components/case-study/count-up";
import { Reveal } from "@/components/motion/reveal";
import type { CaseStudySpotlightSection } from "@/content/case-studies/types";
import { useInViewOnce } from "@/hooks/use-in-view-once";

/** Steps as sticker chips on a dashed line, popping in one after another. */
function Steps({ steps }: { steps: readonly string[] }) {
	const ref = useRef<HTMLOListElement>(null);
	const inView = useInViewOnce(ref, { threshold: 0.6 });

	return (
		<ol ref={ref} className="cs-steps" data-inview={inView ? "in" : "pending"}>
			{steps.map((step, index) => (
				<li
					key={step}
					className="cs-step"
					style={
						{
							"--i": index,
							rotate: `${index % 2 ? 2.5 : -2.5}deg`,
						} as CSSProperties
					}
				>
					<span aria-hidden className="cs-step-n">
						{index + 1}
					</span>
					{step}
				</li>
			))}
		</ol>
	);
}

export function SpotlightSection({
	section,
}: {
	section: CaseStudySpotlightSection;
}) {
	const isPortrait = section.media?.orientation === "portrait";
	const steps = section.steps ?? [];

	return (
		<section id={`sec-${section.id}`} className="cs-section cs-band">
			<div className="cs-band-inner">
				<Reveal className="cs-band-grid">
					<div>
						<h2 className="cs-heading font-display">{section.heading}</h2>
						<p className="cs-band-body">{section.body}</p>
					</div>
					{section.metric ? (
						<div className="cs-band-metric">
							<CountUp
								value={section.metric.value}
								className="cs-band-value font-display"
							/>
							<span className="cs-band-label">{section.metric.label}</span>
						</div>
					) : null}
				</Reveal>

				{steps.length > 0 ? <Steps steps={steps} /> : null}

				{section.media ? (
					<Reveal
						className={isPortrait ? "cs-band-media-tall" : "cs-band-media"}
					>
						<CaseStudyMediaFrame media={section.media} />
					</Reveal>
				) : null}
			</div>
		</section>
	);
}
