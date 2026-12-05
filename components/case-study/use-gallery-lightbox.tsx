"use client";

import { useCallback, useMemo, useState } from "react";
import {
	type LightboxPhoto,
	PhotoLightbox,
} from "@/components/photography/photo-lightbox";
import type { CaseStudyImage } from "@/content/case-studies/types";

/**
 * The frosted lightbox over a set of images, stepping between them. Returns
 * `open(index)` and the lightbox to render.
 */
export function useGalleryLightbox(images: readonly CaseStudyImage[]) {
	const [activeIndex, setActiveIndex] = useState<number | null>(null);
	const count = images.length;

	const close = useCallback(() => setActiveIndex(null), []);
	const previous = useCallback(
		() =>
			setActiveIndex((current) =>
				current === null ? current : (current - 1 + count) % count,
			),
		[count],
	);
	const next = useCallback(
		() =>
			setActiveIndex((current) =>
				current === null ? current : (current + 1) % count,
			),
		[count],
	);

	const photos = useMemo<LightboxPhoto[]>(
		() =>
			images.map((image) => ({
				id: image.src,
				src: image.src,
				alt: image.alt,
				width: image.width,
				height: image.height,
				locationName: "",
				shotAtLabel: "",
			})),
		[images],
	);

	const lightbox = (
		<PhotoLightbox
			photos={photos}
			activeIndex={activeIndex}
			onClose={close}
			onPrevious={count > 1 ? previous : undefined}
			onNext={count > 1 ? next : undefined}
			showDetails={false}
			useAspectRatioFrame={false}
			variant="frost"
		/>
	);

	return { open: setActiveIndex, lightbox };
}
