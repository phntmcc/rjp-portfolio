import exifr from "exifr";
import {
	UPLOAD_SOURCE_JPEG_QUALITY,
	UPLOAD_SOURCE_MAX_PX,
} from "@/lib/photography-constants";
import {
	EMPTY_PHOTO_EXIF,
	EXIFR_PARSE_OPTIONS,
	exifFromExifrRecord,
	type PhotoExif,
} from "@/lib/photography-exif";

/**
 * Browser-side half of the admin upload. Camera files are shrunk to the largest
 * size the server pipeline renders from, so a ~17MB original becomes a ~1-3MB
 * JPEG that is PUT straight to Supabase Storage.
 *
 * The original file is never uploaded: it carries every byte of camera EXIF,
 * GPS included. If the browser cannot re-encode it, the photo fails instead.
 */

export const PHOTO_FILE_ACCEPT =
	".jpg,.jpeg,.heic,.heif,image/jpeg,image/heic,image/heif";

function isHeicFile(file: File) {
	return /^image\/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
}

export function isJpegFile(file: File) {
	return (
		file.type === "image/jpeg" ||
		file.type === "image/jpg" ||
		/\.jpe?g$/i.test(file.name)
	);
}

export function isAcceptedPhotoFile(file: File) {
	return isJpegFile(file) || isHeicFile(file);
}

/** The browser cannot decode this file at all, so retrying will not help. */
export class UndecodableImageError extends Error {}

export const PREPARE_UNSUPPORTED_CODE = "prepare_unsupported";
export const PREPARE_UNSUPPORTED_MESSAGE =
	"This photo couldn't be prepared in this browser. Try Chrome or Safari.";

/**
 * The browser decoded the file but could not shrink and re-encode it. The
 * original is never sent in its place, so retrying in this browser won't help.
 * Extends UndecodableImageError so existing callers treat it as final.
 */
export class PhotoPrepareError extends UndecodableImageError {
	readonly code = PREPARE_UNSUPPORTED_CODE;

	constructor(readonly detail: string | null = null) {
		super(PREPARE_UNSUPPORTED_MESSAGE);
	}
}

export type PreparedPhoto = {
	blob: Blob;
	width: number;
	height: number;
};

/**
 * Reads EXIF from the original file. Shrinking re-encodes the image, which
 * strips its metadata, so this must run against the untouched file.
 */
export async function readPhotoExif(file: File): Promise<PhotoExif> {
	try {
		return exifFromExifrRecord(await exifr.parse(file, EXIFR_PARSE_OPTIONS));
	} catch {
		return { ...EMPTY_PHOTO_EXIF };
	}
}

async function decodeOriented(file: File) {
	try {
		// `from-image` bakes the EXIF rotation into the pixels; the re-encoded
		// file carries no EXIF, so it would otherwise be lost. `default` colour
		// space conversion colour-manages the decode into the canvas's sRGB.
		return await createImageBitmap(file, {
			imageOrientation: "from-image",
			colorSpaceConversion: "default",
		});
	} catch {
		throw new UndecodableImageError(
			isHeicFile(file)
				? "This browser can't decode HEIC. Use Safari or export a JPEG."
				: "This browser couldn't decode the image.",
		);
	}
}

/**
 * High-quality downscale where supported. Browsers that ignore the resize
 * options return the bitmap at full size, and `drawImage` scales it instead.
 */
async function resizeBitmap(
	source: ImageBitmap,
	width: number,
	height: number,
) {
	if (width === source.width && height === source.height) return source;
	try {
		return await createImageBitmap(source, {
			resizeWidth: width,
			resizeHeight: height,
			resizeQuality: "high",
		});
	} catch {
		return source;
	}
}

type Context2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

function drawInto(
	context: Context2D | null,
	image: ImageBitmap,
	width: number,
	height: number,
) {
	if (!context) throw new Error("Canvas 2D is unavailable");
	context.imageSmoothingEnabled = true;
	context.imageSmoothingQuality = "high";
	context.drawImage(image, 0, 0, width, height);
}

const CONTEXT_OPTIONS: CanvasRenderingContext2DSettings = {
	alpha: false,
	colorSpace: "srgb",
};

async function encodeJpeg(image: ImageBitmap, width: number, height: number) {
	const quality = UPLOAD_SOURCE_JPEG_QUALITY;

	if (typeof OffscreenCanvas !== "undefined") {
		try {
			const canvas = new OffscreenCanvas(width, height);
			drawInto(canvas.getContext("2d", CONTEXT_OPTIONS), image, width, height);
			return await canvas.convertToBlob({ type: "image/jpeg", quality });
		} catch {
			// Fall through to a DOM canvas, e.g. Safari builds without 2D
			// OffscreenCanvas support.
		}
	}

	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	drawInto(canvas.getContext("2d", CONTEXT_OPTIONS), image, width, height);
	const blob = await new Promise<Blob | null>((resolve) =>
		canvas.toBlob(resolve, "image/jpeg", quality),
	);
	// Release the backing store now rather than at GC.
	canvas.width = 0;
	canvas.height = 0;
	if (!blob) throw new Error("Could not encode the image");
	return blob;
}

/**
 * Shrinks and re-encodes a photo for upload. Throws UndecodableImageError when
 * the browser can't decode the file, and PhotoPrepareError (code
 * `prepare_unsupported`) when it decodes but can't be re-encoded.
 */
export async function preparePhotoForUpload(
	file: File,
): Promise<PreparedPhoto> {
	const original = await decodeOriented(file);
	let resized: ImageBitmap | null = null;

	try {
		const scale = Math.min(
			1,
			UPLOAD_SOURCE_MAX_PX / Math.max(original.width, original.height),
		);
		const width = Math.max(1, Math.round(original.width * scale));
		const height = Math.max(1, Math.round(original.height * scale));

		resized = await resizeBitmap(original, width, height);
		const blob = await encodeJpeg(resized, width, height);
		return { blob, width, height };
	} catch (error) {
		throw new PhotoPrepareError(
			error instanceof Error ? error.message : String(error),
		);
	} finally {
		if (resized && resized !== original) resized.close();
		original.close();
	}
}

class UploadHttpError extends Error {
	constructor(
		message: string,
		readonly status: number,
	) {
		super(message);
	}
}

/**
 * PUTs a file to a Supabase signed upload URL. XHR rather than fetch because
 * fetch still cannot report upload progress.
 */
export function putToSignedUrl(
	signedUrl: string,
	body: Blob,
	onProgress: (fraction: number) => void,
) {
	return new Promise<void>((resolve, reject) => {
		const xhr = new XMLHttpRequest();
		xhr.open("PUT", signedUrl);
		xhr.setRequestHeader("content-type", body.type || "image/jpeg");
		xhr.setRequestHeader("x-upsert", "false");
		xhr.upload.onprogress = (event) => {
			if (event.lengthComputable && event.total > 0) {
				onProgress(event.loaded / event.total);
			}
		};
		xhr.onload = () => {
			if (xhr.status >= 200 && xhr.status < 300) {
				resolve();
				return;
			}
			let message = `Storage upload failed (${xhr.status})`;
			try {
				const payload = JSON.parse(xhr.responseText) as {
					message?: string;
					error?: string;
				};
				message = payload.message ?? payload.error ?? message;
			} catch {
				// Keep the status-only message.
			}
			reject(new UploadHttpError(message, xhr.status));
		};
		xhr.onerror = () =>
			reject(new UploadHttpError("Network error during upload", 0));
		xhr.send(body);
	});
}
