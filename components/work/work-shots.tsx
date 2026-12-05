import Image from "next/image";
import type { CSSProperties } from "react";
import type { WorkCardContent } from "@/content/home";
import type { PhotographyPhoto } from "@/lib/photography";

const CARD_SIZES = "(min-width: 992px) 60vw, 100vw";

/** A site screenshot rising from the card's bottom edge. */
export function BrowserShot({
	image,
	eager = false,
	priority = false,
	sizes = CARD_SIZES,
}: {
	image: WorkCardContent["image"];
	/** Above the fold on wide screens: load straight away. */
	eager?: boolean;
	/** The page's LCP image: fetched ahead of everything else. */
	priority?: boolean;
	/** The card's rendered width, when it's narrower than the default. */
	sizes?: string;
}) {
	return (
		<span className="work-shot-browser">
			<Image
				src={image.src}
				alt={image.alt}
				width={image.width}
				height={image.height}
				sizes={sizes}
				loading={eager || priority ? "eager" : undefined}
				fetchPriority={priority ? "high" : undefined}
				className="block h-auto w-full"
			/>
		</span>
	);
}

/** An app screen in a slim ink bezel, centred and rising from the bottom. */
export function PhoneShot({
	image,
	eager = false,
}: {
	image: WorkCardContent["image"];
	eager?: boolean;
}) {
	return (
		<span className="work-shot-phone">
			<Image
				src={image.src}
				alt={image.alt}
				width={image.width}
				height={image.height}
				sizes="(min-width: 992px) 320px, 60vw"
				loading={eager ? "eager" : undefined}
				className="block h-auto w-full rounded-[30px]"
			/>
		</span>
	);
}

const FAN = [
	{ rotate: -9, x: -52 },
	{ rotate: 4, x: 0 },
	{ rotate: -3, x: 52 },
] as const;

/** Three recent photos fanned out like prints. */
export function PhotoFan({
	photos,
}: {
	photos: readonly Pick<
		PhotographyPhoto,
		"id" | "thumbUrl" | "title" | "locationName"
	>[];
}) {
	return (
		<span className="work-shot-fan">
			{photos.slice(0, 3).map((photo, index) => {
				const pose = FAN[index] ?? FAN[1];
				return (
					<span
						key={photo.id}
						className="work-print"
						style={
							{
								"--x": `${pose.x}%`,
								"--r": `${pose.rotate}deg`,
								zIndex: index === 1 ? 2 : 1,
							} as CSSProperties
						}
					>
						<span className="relative block aspect-[4/5] w-full overflow-hidden rounded-[6px] bg-surface">
							<Image
								src={photo.thumbUrl}
								alt={photo.title ?? `A photo from ${photo.locationName}`}
								fill
								sizes="(min-width: 992px) 280px, 40vw"
								className="object-cover"
							/>
						</span>
					</span>
				);
			})}
		</span>
	);
}
