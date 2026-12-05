"use client";

import Image from "next/image";
import { type CSSProperties, useId, useState } from "react";
import { SectionIntro } from "@/components/case-study/section-heading";
import { Reveal } from "@/components/motion/reveal";
import type { CaseStudyAnatomySection } from "@/content/case-studies/types";

/**
 * One image with numbered hotspots. Hovering, focusing or tapping a spot (or
 * its line in the key) opens that spot's short note; the first is open to
 * start with.
 */
export function AnatomySection({
	section,
}: {
	section: CaseStudyAnatomySection;
}) {
	const [active, setActive] = useState(0);
	const id = useId();
	const { image, spots, footer } = section;

	return (
		<section id={`sec-${section.id}`} className="cs-section cs-anatomy">
			<SectionIntro heading={section.heading} body={section.body} />
			<Reveal className="cs-xl cs-anatomy-grid">
				<div
					className="cs-anatomy-panel"
					style={section.ground ? { background: section.ground } : undefined}
				>
					<div className="cs-anatomy-figure">
						<Image
							src={image.src}
							alt={image.alt}
							width={image.width}
							height={image.height}
							sizes="(min-width: 1100px) 50vw, 92vw"
							className="block h-auto w-full"
						/>
						{spots.map((spot, index) => (
							<button
								key={spot.title}
								type="button"
								className="cs-spot"
								data-active={index === active ? "" : undefined}
								style={
									{
										"--x": `${spot.x}%`,
										"--y": `${spot.y}%`,
										"--i": index,
									} as CSSProperties
								}
								aria-label={`${index + 1}. ${spot.title}`}
								aria-describedby={`${id}-note-${index}`}
								aria-pressed={index === active}
								onPointerEnter={(event) => {
									if (event.pointerType === "mouse") setActive(index);
								}}
								onFocus={() => setActive(index)}
								onClick={() => setActive(index)}
							>
								<span aria-hidden>{index + 1}</span>
							</button>
						))}
					</div>
					{footer ? (
						<figure className="cs-anatomy-footer">
							<Image
								src={footer.image.src}
								alt={footer.image.alt}
								width={footer.image.width}
								height={footer.image.height}
								sizes="(min-width: 1100px) 50vw, 92vw"
								className="block h-auto w-full"
							/>
							<figcaption>{footer.caption}</figcaption>
						</figure>
					) : null}
				</div>

				<ol className="cs-key">
					{spots.map((spot, index) => (
						<li
							key={spot.title}
							className="cs-key-item"
							data-active={index === active ? "" : undefined}
						>
							<button
								type="button"
								className="cs-key-button"
								aria-expanded={index === active}
								aria-controls={`${id}-note-${index}`}
								onPointerEnter={(event) => {
									if (event.pointerType === "mouse") setActive(index);
								}}
								onClick={() => setActive(index)}
							>
								<span aria-hidden className="cs-key-n">
									{index + 1}
								</span>
								<span className="cs-key-title font-display">{spot.title}</span>
							</button>
							<div id={`${id}-note-${index}`} className="cs-key-note">
								<p>{spot.note}</p>
							</div>
						</li>
					))}
				</ol>
			</Reveal>
		</section>
	);
}
