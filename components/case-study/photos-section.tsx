"use client";

import Image from "next/image";
import { type CSSProperties, useMemo } from "react";
import { SectionIntro } from "@/components/case-study/section-heading";
import { useGalleryLightbox } from "@/components/case-study/use-gallery-lightbox";
import { Reveal } from "@/components/motion/reveal";
import type { CaseStudyPhotosSection } from "@/content/case-studies/types";

/**
 * An editorial photo essay: rows of one to three photos, each row sharing a
 * height so the frames sit flush. Every photo opens in the lightbox, stepping
 * through the set.
 */
export function PhotosSection({
	section,
}: {
	section: CaseStudyPhotosSection;
}) {
	const images = useMemo(
		() => section.rows.flatMap((row) => row.images),
		[section.rows],
	);
	const { open, lightbox } = useGalleryLightbox(images);
	let index = 0;

	return (
		<section id={`sec-${section.id}`} className="cs-section cs-photos">
			<SectionIntro heading={section.heading} body={section.body} />
			<div className="cs-xl cs-essay">
				{section.rows.map((row) => {
					const key = row.images.map((image) => image.src).join("|");
					return (
						<Reveal
							key={key}
							className="cs-essay-row"
							data-pair={row.pair ? "" : undefined}
							data-count={String(row.images.length)}
						>
							{row.images.map((image) => {
								const at = index++;
								const ratio = image.width / image.height;
								return (
									<button
										key={image.src}
										type="button"
										onClick={() => open(at)}
										aria-label={`Open photo: ${image.alt}`}
										className="cs-essay-photo"
										style={
											{
												"--ratio": ratio.toFixed(4),
												aspectRatio: `${image.width} / ${image.height}`,
											} as CSSProperties
										}
									>
										<Image
											src={image.src}
											alt={image.alt}
											width={image.width}
											height={image.height}
											sizes={`(min-width: 768px) ${Math.round(
												(ratio /
													row.images.reduce(
														(sum, item) => sum + item.width / item.height,
														0,
													)) *
													90,
											)}vw, 100vw`}
											className="block size-full object-cover"
										/>
									</button>
								);
							})}
						</Reveal>
					);
				})}
			</div>
			{lightbox}
		</section>
	);
}
