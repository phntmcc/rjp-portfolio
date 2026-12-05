"use client";

import Image from "next/image";
import { useMemo, useRef } from "react";
import { PhoneFrame } from "@/components/case-study/device-frames";
import { SectionIntro } from "@/components/case-study/section-heading";
import { useDragRail } from "@/components/case-study/use-drag-rail";
import { useGalleryLightbox } from "@/components/case-study/use-gallery-lightbox";
import { Reveal } from "@/components/motion/reveal";
import type { CaseStudyFlowSection } from "@/content/case-studies/types";

/**
 * A sequence of real screens in a draggable rail: each in its phone (or as
 * a printed page), with its step number and a few words. A screen opens
 * full size in the lightbox.
 */
export function FlowSection({ section }: { section: CaseStudyFlowSection }) {
	const scrollerRef = useRef<HTMLOListElement>(null);
	const { pill, onKeyDown } = useDragRail(scrollerRef, ".cs-flow-step");
	const images = useMemo(
		() => section.steps.map((step) => step.image),
		[section.steps],
	);
	const { open, lightbox } = useGalleryLightbox(images);

	return (
		<section id={`sec-${section.id}`} className="cs-section cs-flow">
			<SectionIntro heading={section.heading} body={section.body} />
			<Reveal delay={0.06}>
				<ol
					ref={scrollerRef}
					aria-label={`${section.label}, use the arrow keys to scroll`}
					// biome-ignore lint/a11y/noNoninteractiveTabindex: the rail scrolls with the arrow keys.
					tabIndex={0}
					onKeyDown={onKeyDown}
					className="cs-rail cs-flow-rail"
				>
					{section.steps.map((step, index) => (
						<li
							key={step.image.src}
							className="cs-flow-step"
							data-frame={step.frame ?? "phone"}
						>
							<button
								type="button"
								onClick={() => open(index)}
								aria-label={`Open screen ${index + 1}: ${step.image.alt}`}
								className="cs-flow-open"
							>
								{step.frame === "page" ? (
									<span className="cs-page">
										<Image
											src={step.image.src}
											alt={step.image.alt}
											width={step.image.width}
											height={step.image.height}
											sizes="(min-width: 768px) 460px, 70vw"
											draggable={false}
											className="block h-auto w-full"
										/>
									</span>
								) : (
									<PhoneFrame
										image={step.image}
										sizes="(min-width: 2000px) 400px, (min-width: 768px) 300px, 62vw"
									/>
								)}
							</button>
							<p className="cs-flow-caption">
								<span aria-hidden className="cs-flow-n">
									{index + 1}
								</span>
								<span>{step.caption}</span>
							</p>
						</li>
					))}
				</ol>
			</Reveal>
			{pill}
			{lightbox}
		</section>
	);
}
