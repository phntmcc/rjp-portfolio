export const DEFAULT_PHOTO_WIDTH = 1600;
export const DEFAULT_PHOTO_HEIGHT = 1067;

export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;
export const DISPLAY_MAX_PX = 2400;
export const THUMB_MAX_PX = 1200;
export const PHOTOGRAPHY_PAGE_SIZE = 18;
export const PHOTOGRAPHY_MAX_PAGE_SIZE = 48;

// The xl grid column is (1344 - 96 padding - 32 gap) / 3 = 405 CSS px. 1260w is
// offered only through a desktop-scoped <source>; on a ~342px phone slot 840w is
// already 2.45x, and a 3x rung would more than double mobile transfer.
export const GRID_VARIANT_WIDTHS = [420, 840, 1260] as const;
// A spanned tile is ~827px, where the standard ladder would top out at 1.5x
// supersampling. Encoded only for photos wide enough to span, and withheld from
// standard tiles by GRID_STANDARD_MAX_WIDTH.
const GRID_WIDE_VARIANT_WIDTH = 1680;
export const GRID_STANDARD_MAX_WIDTH = 1260;
// Phone and tablet slots stay below the widest rung, so a 3x device cannot pull
// 1260w into a slot less than half that wide.
export const GRID_NARROW_MAX_WIDTH = 840;
// The lightbox frame is capped at 95vh/95vw; 2400 matches DISPLAY_MAX_PX.
export const DISPLAY_VARIANT_WIDTHS = [1280, 1920, 2400] as const;

// The admin page shrinks camera files in the browser so uploads skip Vercel's
// ~4.5MB body cap. The long edge stops at the widest pixel anything renders
// from the upload: DISPLAY_MAX_PX bounds the display JPEG and every AVIF rung is
// capped at the display width, so nothing the pipeline would use is discarded.
export const UPLOAD_SOURCE_MAX_PX = Math.max(
	DISPLAY_MAX_PX,
	...DISPLAY_VARIANT_WIDTHS,
	GRID_WIDE_VARIANT_WIDTH,
	...GRID_VARIANT_WIDTHS,
);
// High enough that the server's re-encode starts from a visually clean source;
// a 6240x4160 Fujifilm JPEG of ~17MB lands around 1-3MB at 2400px.
export const UPLOAD_SOURCE_JPEG_QUALITY = 0.92;

// Tiered by how each rung is painted. 420w lands in a 405px slot nearly
// pixel-for-pixel with no downsample to mask artifacts, so it needs the
// headroom; wider rungs are always halved into their slot, which hides far more.
// At 420w, q45 averaged 13.9KB and q58 21.2KB across 6 photos.
export const AVIF_GRID_QUALITY_1X = 58;
export const AVIF_GRID_QUALITY_2X = 50;
// Originals were discarded, so 2400px is a hard ceiling and quality is the only
// lever left; a 1440p lightbox supersamples by barely 1.17x. Across 5 photos q50
// averaged 300KB and q58 425KB, which is fine for an explicit click.
export const AVIF_DISPLAY_QUALITY = 58;
// Beyond 4 the encoder buys ~2% bytes for 3x the time.
export const AVIF_EFFORT = 4;

export const BLUR_PLACEHOLDER_PX = 16;
export const BLUR_PLACEHOLDER_QUALITY = 40;

// Object paths embed an immutable uuid, so they can be cached for a year.
// The Supabase SDK only accepts a seconds value and emits `max-age=<n>`.
export const STORAGE_CACHE_CONTROL_SECONDS = "31536000";

// Two rows of three at xl.
export const GRID_PRIORITY_COUNT = 6;

/** Above square, so near-square crops stay single-column. */
const WIDE_TILE_MIN_RATIO = 1.2;

function isWideTile(width: number, height: number) {
	return height > 0 && width / height >= WIDE_TILE_MIN_RATIO;
}

/**
 * Caps each rung at the source width and dedupes, so a `w` descriptor can never
 * claim more pixels than the file holds.
 */
export function capLadderWidths(widths: readonly number[], maxWidth: number) {
	const capped = new Set(widths.map((width) => Math.min(width, maxWidth)));
	return [...capped].sort((a, b) => a - b);
}

/** The grid rungs a photo should have on disk. */
export function gridLadderWidths(width: number, height: number) {
	const widths = isWideTile(width, height)
		? [...GRID_VARIANT_WIDTHS, GRID_WIDE_VARIANT_WIDTH]
		: GRID_VARIANT_WIDTHS;
	return capLadderWidths(widths, width);
}
