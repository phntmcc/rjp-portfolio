import type { CSSProperties } from "react";
import { PhotoPicture } from "@/components/photography/photo-picture";
import {
	frameNumber,
	photoSettings,
} from "@/components/photography/photo-settings";
import type { PhotographyPhoto } from "@/lib/photography";
import {
	GRID_NARROW_MAX_WIDTH,
	GRID_STANDARD_MAX_WIDTH,
} from "@/lib/photography-constants";

/** Gap between tiles, as a share of the column width (per column count). */
export const MASONRY_GAP: Record<MasonryColumns, number> = {
	2: 0.06,
	3: 0.045,
	4: 0.045,
};

export type MasonryColumns = 2 | 3 | 4;

/** A tile's column and top edge, in column widths. */
type MasonrySlot = { column: number; top: number };

export type MasonryLayout = {
	slots: MasonrySlot[];
	/** The tallest column, in column widths. */
	height: number;
};

/** Keeps a freak panorama or sliver from dominating a column. */
function tileRatio(photo: Pick<PhotographyPhoto, "width" | "height">) {
	const ratio = photo.height / Math.max(1, photo.width);
	return Math.min(1.8, Math.max(0.5, ratio));
}

/**
 * Masonry from the known aspect ratios: each photo drops into the shortest
 * column, in order. Pure arithmetic, so the server lays out every
 * breakpoint up front (no measuring, no reflow on hydration), and appending
 * a page never moves a tile already on screen.
 */
export function masonryLayout(
	photos: readonly Pick<PhotographyPhoto, "width" | "height">[],
	columns: MasonryColumns,
): MasonryLayout {
	const gap = MASONRY_GAP[columns];
	const heights = new Array<number>(columns).fill(0);
	const slots = photos.map((photo) => {
		let column = 0;
		for (let index = 1; index < columns; index += 1) {
			// A hair of tolerance keeps near-level columns filling left to right.
			if (heights[index] < heights[column] - 0.02) column = index;
		}
		const top = heights[column];
		heights[column] = top + tileRatio(photo) + gap;
		return { column, top };
	});
	return { slots, height: Math.max(0, Math.max(...heights) - gap) };
}

const SOURCES = [
	{
		media: "(min-width: 1800px)",
		sizes: "min(560px, 23vw)",
		maxWidth: GRID_STANDARD_MAX_WIDTH,
	},
	{
		media: "(min-width: 768px)",
		sizes: "31vw",
		maxWidth: GRID_STANDARD_MAX_WIDTH,
	},
	{ sizes: "calc(50vw - 22px)", maxWidth: GRID_NARROW_MAX_WIDTH },
] as const;

type PhotoTileProps = {
	photo: PhotographyPhoto;
	index: number;
	/** Placement at 2, 3 and 4 columns. */
	slots: Record<MasonryColumns, MasonrySlot>;
	priority: boolean;
	/** Waits for the staggered reveal (below the first rows). */
	deferred: boolean;
	registerReveal?: (node: HTMLElement | null) => void;
	onOpen: (photoId: string) => void;
};

/**
 * One photo. On a fine pointer it tilts a touch toward the cursor (driven
 * by the board) and a frosted card rises with the place, the month, the
 * settings and its frame number on the roll.
 */
export function PhotoTile({
	photo,
	index,
	slots,
	priority,
	deferred,
	registerReveal,
	onOpen,
}: PhotoTileProps) {
	const settings = photoSettings(photo);
	const alt = photo.title ?? `${photo.locationName}, ${photo.shotAtLabel}`;
	const sources = SOURCES;
	const frame = frameNumber(index);

	return (
		<figure
			ref={deferred ? registerReveal : undefined}
			data-photo-pending={deferred ? "" : undefined}
			className={`ph-tile ${deferred ? "" : "animate-bento-in"}`}
			style={
				{
					"--r": tileRatio(photo).toFixed(4),
					"--c2": slots[2].column,
					"--t2": slots[2].top.toFixed(4),
					"--c3": slots[3].column,
					"--t3": slots[3].top.toFixed(4),
					"--c4": slots[4].column,
					"--t4": slots[4].top.toFixed(4),
					"--bento-delay": deferred ? undefined : `${0.08 + index * 0.05}s`,
				} as CSSProperties
			}
		>
			<button
				type="button"
				onClick={() => onOpen(photo.id)}
				className="ph-tile-btn"
				aria-label={[
					`Open frame ${frame}: ${photo.locationName}, ${photo.shotAtLabel}`,
					...settings,
				].join(", ")}
			>
				<span className="ph-tile-tilt">
					<span className="ph-tile-media">
						<PhotoPicture
							src={photo.thumbUrl}
							alt={alt}
							width={photo.width}
							height={photo.height}
							sizes={sources[sources.length - 1].sizes}
							sources={sources}
							variantRole="grid"
							variants={photo.variants}
							blurDataUrl={photo.blurDataUrl}
							priority={priority}
							layout="cover"
							className="ph-tile-img"
						/>
					</span>
					<span aria-hidden className="ph-tile-info">
						<span className="ph-tile-head">
							<span className="ph-tile-place font-display">
								{photo.locationName}
							</span>
							<span className="ph-tile-frame tabular">{frame}</span>
						</span>
						<span className="ph-tile-date">{photo.shotAtLabel}</span>
						{settings.length > 0 ? (
							<span className="ph-tile-settings tabular">
								{settings.map((value) => (
									<span key={value} className="ph-tile-setting">
										{value}
									</span>
								))}
							</span>
						) : null}
					</span>
				</span>
			</button>
		</figure>
	);
}
