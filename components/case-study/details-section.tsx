"use client";

import Image from "next/image";
import { type CSSProperties, useMemo } from "react";
import { SectionIntro } from "@/components/case-study/section-heading";
import { useGalleryLightbox } from "@/components/case-study/use-gallery-lightbox";
import { Reveal } from "@/components/motion/reveal";
import type { CaseStudyDetailsSection } from "@/content/case-studies/types";

/**
 * An annotated bento of close crops: tiles of varied sizes, each with a
 * one-line callout, resting at a slight tilt on hover. A tile opens its crop
 * full size.
 */
export function DetailsSection({
	section,
}: {
	section: CaseStudyDetailsSection;
}) {
	const images = useMemo(
		() => section.tiles.map((tile) => tile.image),
		[section.tiles],
	);
	const { open, lightbox } = useGalleryLightbox(images);

	return (
		<section id={`sec-${section.id}`} className="cs-section cs-details">
			<SectionIntro heading={section.heading} body={section.body} />
			<ul className="cs-xl cs-bento">
				{section.tiles.map((tile, index) => {
					const span = tile.span ?? 6;
					return (
						<Reveal
							as="li"
							key={tile.image.src}
							delay={(index % 3) * 0.06}
							className="cs-tile"
							data-span={String(span)}
							data-tall={tile.tall ? "" : undefined}
						>
							<button
								type="button"
								onClick={() => open(index)}
								aria-label={`Open detail: ${tile.image.alt}`}
								className="cs-tile-card"
								style={
									{
										"--tilt": `${index % 2 ? 1.4 : -1.4}deg`,
										"--ratio": `${tile.image.width} / ${tile.image.height}`,
										background: tile.ground,
									} as CSSProperties
								}
							>
								<span className="cs-tile-media">
									<Image
										src={tile.image.src}
										alt={tile.image.alt}
										width={tile.image.width}
										height={tile.image.height}
										sizes={`(min-width: 900px) ${Math.round((span / 12) * 70)}vw, 90vw`}
										className="cs-tile-img"
									/>
								</span>
								<span className="cs-tile-caption">
									<span aria-hidden className="cs-tile-dot" />
									<span>{tile.caption}</span>
								</span>
							</button>
						</Reveal>
					);
				})}
			</ul>
			{lightbox}
		</section>
	);
}
