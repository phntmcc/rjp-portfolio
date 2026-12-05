"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { useDragRail } from "@/components/case-study/use-drag-rail";
import {
	type LightboxPhoto,
	PhotoLightbox,
} from "@/components/photography/photo-lightbox";
import type { ProjectGalleryImage } from "@/content/projects";

type CaseStudyMediaRailProps = {
	images: readonly ProjectGalleryImage[];
	label: string;
};

/**
 * A horizontal, snapping rail of images that bleeds off the right edge.
 * Mouse users drag it (with momentum) and a "Drag" pill trails the cursor;
 * touch scrolls natively; the keyboard focuses it and steps with the arrows.
 * Each image opens the frosted lightbox.
 */
export function CaseStudyMediaRail({ images, label }: CaseStudyMediaRailProps) {
	const scrollerRef = useRef<HTMLElement>(null);
	const { pill, onKeyDown } = useDragRail(scrollerRef, ".cs-rail-item");
	const [activeIndex, setActiveIndex] = useState<number | null>(null);

	const close = useCallback(() => setActiveIndex(null), []);
	const previous = useCallback(
		() =>
			setActiveIndex((current) =>
				current === null
					? current
					: (current - 1 + images.length) % images.length,
			),
		[images.length],
	);
	const next = useCallback(
		() =>
			setActiveIndex((current) =>
				current === null ? current : (current + 1) % images.length,
			),
		[images.length],
	);

	const photos: LightboxPhoto[] = images.map((image) => ({
		id: image.id,
		src: image.src,
		alt: image.alt,
		width: image.width,
		height: image.height,
		locationName: "",
		shotAtLabel: "",
	}));

	return (
		<>
			<section
				ref={scrollerRef}
				aria-label={`${label}, use the arrow keys to scroll`}
				// biome-ignore lint/a11y/noNoninteractiveTabindex: the rail scrolls with the arrow keys.
				tabIndex={0}
				onKeyDown={onKeyDown}
				className="cs-rail"
			>
				{images.map((image, index) => (
					<button
						key={image.id}
						type="button"
						onClick={() => setActiveIndex(index)}
						aria-label={`Open image: ${image.alt}`}
						className="cs-rail-item"
						style={{ aspectRatio: `${image.width} / ${image.height}` }}
					>
						<Image
							src={image.src}
							alt={image.alt}
							width={image.width}
							height={image.height}
							draggable={false}
							sizes="(min-width: 768px) 50vw, 80vw"
							className="block size-full object-cover"
						/>
					</button>
				))}
			</section>
			{pill}
			<PhotoLightbox
				photos={photos}
				activeIndex={activeIndex}
				onClose={close}
				onPrevious={previous}
				onNext={next}
				showDetails={false}
				useAspectRatioFrame={false}
				variant="frost"
			/>
		</>
	);
}
