/**
 * The EXIF fields the photos table stores. The browser reads them from the
 * original camera file, because shrinking it before upload strips all metadata,
 * so the server treats them as untrusted input and re-validates every field.
 *
 * GPS is never read or stored: a photo's coordinates can reveal where someone
 * lives. Any latitude or longitude a client sends is ignored.
 */
export type PhotoExif = {
	cameraMake: string | null;
	cameraModel: string | null;
	lens: string | null;
	/** Millimetres. */
	focalLength: number | null;
	fNumber: number | null;
	/** Seconds. */
	exposureTime: number | null;
	iso: number | null;
	/** ISO 8601 instant. */
	shotAt: string | null;
};

export const EMPTY_PHOTO_EXIF: PhotoExif = {
	cameraMake: null,
	cameraModel: null,
	lens: null,
	focalLength: null,
	fNumber: null,
	exposureTime: null,
	iso: null,
	shotAt: null,
};

const MAX_TEXT_LENGTH = 120;
const EARLIEST_SHOT_AT = Date.UTC(1900, 0, 1);
// Camera clocks drift and time zones are guessed, so allow a little slack.
const SHOT_AT_FUTURE_SLACK_MS = 2 * 24 * 60 * 60 * 1000;

function cleanText(value: unknown) {
	if (typeof value !== "string") return null;
	const cleaned = value
		.replace(/\p{Cc}/gu, "")
		.trim()
		.slice(0, MAX_TEXT_LENGTH);
	return cleaned.length > 0 ? cleaned : null;
}

function numberInRange(value: unknown, min: number, max: number) {
	if (typeof value !== "number" || !Number.isFinite(value)) return null;
	return value >= min && value <= max ? value : null;
}

function cleanShotAt(value: unknown) {
	const date =
		value instanceof Date
			? value
			: typeof value === "string" && value.length <= 40
				? new Date(value)
				: null;
	if (!date) return null;
	const time = date.valueOf();
	if (Number.isNaN(time)) return null;
	if (time < EARLIEST_SHOT_AT || time > Date.now() + SHOT_AT_FUTURE_SLACK_MS) {
		return null;
	}
	return date.toISOString();
}

/** Coerces untrusted input into a PhotoExif, dropping anything implausible. */
export function sanitizePhotoExif(input: unknown): PhotoExif {
	if (!input || typeof input !== "object") return { ...EMPTY_PHOTO_EXIF };
	const raw = input as Record<string, unknown>;

	return {
		cameraMake: cleanText(raw.cameraMake),
		cameraModel: cleanText(raw.cameraModel),
		lens: cleanText(raw.lens),
		focalLength: numberInRange(raw.focalLength, 1, 5000),
		fNumber: numberInRange(raw.fNumber, 0.5, 128),
		exposureTime: numberInRange(raw.exposureTime, 1e-6, 86_400),
		iso: numberInRange(raw.iso, 1, 10_000_000),
		shotAt: cleanShotAt(raw.shotAt),
	};
}

/**
 * Options for `exifr.parse()`: the defaults minus the GPS block, so coordinates
 * are never even decoded.
 */
export const EXIFR_PARSE_OPTIONS = { gps: false } as const;

/** Maps the output of `exifr.parse()` to a PhotoExif. */
export function exifFromExifrRecord(record: unknown): PhotoExif {
	if (!record || typeof record !== "object") return { ...EMPTY_PHOTO_EXIF };
	const raw = record as Record<string, unknown>;

	return sanitizePhotoExif({
		cameraMake: raw.Make,
		cameraModel: raw.Model,
		lens: raw.LensModel,
		focalLength: raw.FocalLength,
		fNumber: raw.FNumber,
		exposureTime: raw.ExposureTime,
		iso: raw.ISO,
		// exifr revives the wall-clock DateTimeOriginal in the parser's local
		// zone, which matches how uploads from localhost have always been dated.
		shotAt: raw.DateTimeOriginal,
	});
}
