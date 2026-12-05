import Image from "next/image";
import type { CSSProperties } from "react";
import { LiveRing } from "@/components/case-study/live-ring";
import { SectionIntro } from "@/components/case-study/section-heading";
import { Reveal } from "@/components/motion/reveal";
import type { CaseStudyStatesSection } from "@/content/case-studies/types";

/**
 * One control through its states: the live ring large, and each state's
 * real capture beside it with its one-line status. The captures share one
 * scale, so the button keeps its true size from state to state.
 */
export function StatesSection({
	section,
}: {
	section: CaseStudyStatesSection;
}) {
	const widest = Math.max(...section.states.map((state) => state.image.width));

	return (
		<section id={`sec-${section.id}`} className="cs-section cs-states">
			<SectionIntro heading={section.heading} body={section.body} />
			<Reveal
				className="cs-xl cs-states-grid"
				data-ring={section.ring ? "" : undefined}
			>
				{section.ring ? (
					<figure className="cs-states-live">
						<LiveRing bars={section.ring.bars} label={section.ring.caption} />
						<figcaption className="cs-caption">
							{section.ring.caption}
						</figcaption>
					</figure>
				) : null}
				<ol className="cs-states-list">
					{section.states.map((state, index) => (
						<li key={state.image.src} className="cs-state">
							<span className="cs-state-media">
								<Image
									src={state.image.src}
									alt={state.image.alt}
									width={state.image.width}
									height={state.image.height}
									sizes="(min-width: 1100px) 240px, 30vw"
									className="cs-state-img"
									style={
										{
											"--w": `${((state.image.width / widest) * 100).toFixed(2)}%`,
										} as CSSProperties
									}
								/>
							</span>
							<span className="cs-state-caption">
								<span aria-hidden className="cs-flow-n">
									{index + 1}
								</span>
								<span>{state.caption}</span>
							</span>
						</li>
					))}
				</ol>
			</Reveal>
		</section>
	);
}
