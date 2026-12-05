"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import {
	type LightboxPhoto,
	PhotoLightbox,
} from "@/components/photography/photo-lightbox";

type CaseStudyLightboxImageProps = {
	src: string;
	alt: string;
	width: number;
	height: number;
	className?: string;
};

/** A framed image that opens full size in the frosted lightbox. */
export function CaseStudyLightboxImage({
	src,
	alt,
	width,
	height,
	className,
}: CaseStudyLightboxImageProps) {
	const [open, setOpen] = useState(false);

	const openLightbox = useCallback(() => setOpen(true), []);
	const closeLightbox = useCallback(() => setOpen(false), []);

	const lightboxPhotos: LightboxPhoto[] = [
		{
			id: src,
			src,
			alt,
			width,
			height,
			locationName: "",
			shotAtLabel: "",
		},
	];

	return (
		<>
			<button
				type="button"
				onClick={openLightbox}
				aria-label={`Open image: ${alt}`}
				className={`cs-frame ${className ?? ""}`}
				data-portrait={height > width ? "" : undefined}
			>
				<Image
					src={src}
					alt={alt}
					width={width}
					height={height}
					sizes="(min-width: 1440px) 1400px, 100vw"
					className="block h-auto w-full"
				/>
			</button>
			<PhotoLightbox
				photos={lightboxPhotos}
				activeIndex={open ? 0 : null}
				onClose={closeLightbox}
				showDetails={false}
				useAspectRatioFrame={false}
				variant="frost"
			/>
		</>
	);
}
