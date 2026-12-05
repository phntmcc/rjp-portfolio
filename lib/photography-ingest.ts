import "server-only";
import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { avifObjectPath } from "@/lib/photo-variants";
import type { PhotoExif } from "@/lib/photography-exif";
import {
	hasJpegMagicBytes,
	renderAvifLadder,
	renderBlurDataUrl,
	renderDisplayJpeg,
	renderThumbJpeg,
	UPLOADED_INPUT_OPTIONS,
	uploadAvifLadder,
	uploadPhotoObject,
} from "@/lib/photography-variants";
import { getPhotosBucketName } from "@/lib/supabase/env";

/**
 * Shared server-side ingest for both upload routes: render every variant from a
 * source JPEG, upload them, and insert the `photos` row.
 */

const INCOMING_PREFIX = "incoming";
// Anything left here was uploaded but never processed, e.g. a closed tab.
const INCOMING_STALE_MS = 24 * 60 * 60 * 1000;
const INCOMING_PATH_PATTERN =
	/^incoming\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$/;

export function createIncomingPath() {
	return `${INCOMING_PREFIX}/${randomUUID()}.jpg`;
}

/** Guards the process route so it can only read and delete its own uploads. */
export function isIncomingPath(value: unknown): value is string {
	return typeof value === "string" && INCOMING_PATH_PATTERN.test(value);
}

function slugify(value: string) {
	return value
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
}

export type PhotoLocation = { name: string; slug: string };

export function resolveLocation(
	nameInput: unknown,
	slugInput: unknown,
): PhotoLocation | { error: string } {
	const name = typeof nameInput === "string" ? nameInput.trim() : "";
	if (!name) return { error: "Location name is required" };
	if (name.length > 120) return { error: "Location name is too long" };

	const slugSource = typeof slugInput === "string" ? slugInput.trim() : "";
	const slug = slugify(slugSource || name).slice(0, 120);
	if (!slug) return { error: "Unable to generate location slug" };

	return { name, slug };
}

function formatAperture(value: number | null) {
	if (value === null) return null;
	const rounded = Number(value.toFixed(1));
	return Number.isInteger(rounded) ? `f/${rounded}` : `f/${rounded.toFixed(1)}`;
}

function formatFocalLength(value: number | null) {
	return value === null ? null : `${Math.round(value)}mm`;
}

function formatIso(value: number | null) {
	return value === null ? null : `${Math.round(value)}`;
}

function formatShutterSpeed(value: number | null) {
	if (value === null || value <= 0) return null;
	if (value >= 1) return `${Number(value.toFixed(1))}s`;
	const denominator = Math.round(1 / value);
	return denominator > 0 ? `1/${denominator}` : null;
}

/** The uploaded bytes are not an image the pipeline accepts. */
export class PhotoSourceError extends Error {}

/**
 * Rejects anything that is not a decodable JPEG before any work is stored. The
 * magic-byte check runs first so no other format ever reaches a decoder.
 */
async function assertJpegSource(source: Buffer) {
	if (!hasJpegMagicBytes(source)) {
		throw new PhotoSourceError("Source is not a JPEG (bad magic bytes)");
	}
	const { format, width, height } = await sharp(source, UPLOADED_INPUT_OPTIONS)
		.metadata()
		.catch(() => ({ format: undefined, width: 0, height: 0 }));
	if (format !== "jpeg" || !width || !height) {
		throw new PhotoSourceError("Source could not be read as a JPEG");
	}
}

/** Renders every variant; a decode failure here is the source's fault. */
async function renderVariants(source: Buffer) {
	try {
		const displayResult = await renderDisplayJpeg(source);
		const thumbBuffer = await renderThumbJpeg(displayResult.data);
		const blurDataUrl = await renderBlurDataUrl(displayResult.data);
		const avifVariants = await renderAvifLadder(
			source,
			displayResult.info.width,
			displayResult.info.height,
		);
		return { displayResult, thumbBuffer, blurDataUrl, avifVariants };
	} catch (error) {
		const reason = error instanceof Error ? error.message : String(error);
		throw new PhotoSourceError(`Source failed to decode: ${reason}`);
	}
}

async function removeObjects(client: SupabaseClient, paths: string[]) {
	if (paths.length === 0) return;
	await client.storage
		.from(getPhotosBucketName())
		.remove(paths)
		.catch(() => undefined);
}

export async function ingestPhoto({
	client,
	source,
	exif,
	location,
}: {
	client: SupabaseClient;
	source: Buffer;
	exif: PhotoExif;
	location: PhotoLocation;
}) {
	await assertJpegSource(source);

	const { displayResult, thumbBuffer, blurDataUrl, avifVariants } =
		await renderVariants(source);

	const photoId = randomUUID();
	const displayPath = `display/${photoId}.jpg`;
	const thumbPath = `thumb/${photoId}.jpg`;
	const writtenPaths = [
		displayPath,
		thumbPath,
		...avifVariants.map((variant) =>
			avifObjectPath(photoId, variant.role, variant.width),
		),
	];

	try {
		const displayUrl = await uploadPhotoObject({
			client,
			path: displayPath,
			body: displayResult.data,
			contentType: "image/jpeg",
		});
		const thumbUrl = await uploadPhotoObject({
			client,
			path: thumbPath,
			body: thumbBuffer,
			contentType: "image/jpeg",
		});
		const variants = await uploadAvifLadder({
			client,
			photoId,
			variants: avifVariants,
		});

		const { error: insertError } = await client.from("photos").insert({
			id: photoId,
			title: null,
			description: null,
			shot_at: exif.shotAt,
			location_name: location.name,
			location_slug: location.slug,
			// lat/lng are deliberately never written: GPS is not stored.
			camera_make: exif.cameraMake,
			camera_model: exif.cameraModel,
			lens: exif.lens,
			iso: formatIso(exif.iso),
			aperture: formatAperture(exif.fNumber),
			shutter_speed: formatShutterSpeed(exif.exposureTime),
			focal_length: formatFocalLength(exif.focalLength),
			width: displayResult.info.width ?? null,
			height: displayResult.info.height ?? null,
			// Every stored asset has its EXIF orientation baked in, so there is
			// nothing left for a reader to rotate.
			orientation: null,
			blur_data_url: blurDataUrl,
			image_path: displayPath,
			thumb_path: thumbPath,
			display_url: displayUrl,
			thumb_url: thumbUrl,
			variants,
		});
		if (insertError) {
			throw new Error(insertError.message);
		}

		return { id: photoId, displayUrl, thumbUrl };
	} catch (error) {
		// A row-less object is invisible but still costs storage; drop the lot.
		await removeObjects(client, writtenPaths);
		throw error;
	}
}

const SWEEP_PAGE_SIZE = 100;
// Bounds one run; a backlog bigger than this clears over the next runs.
const SWEEP_MAX_PAGES = 20;

/**
 * Deletes uploads that were never processed and are older than a day. Runs
 * after each upload-url request and from the daily cron
 * (`/api/cron/sweep-incoming`), so a quiet admin page can't leave files behind.
 * Returns how many objects it removed; throws if listing fails.
 */
export async function sweepStaleIncoming(client: SupabaseClient) {
	const bucket = client.storage.from(getPhotosBucketName());
	const cutoff = Date.now() - INCOMING_STALE_MS;
	let removed = 0;

	for (let page = 0; page < SWEEP_MAX_PAGES; page += 1) {
		// Oldest first, so once a page holds a fresh object nothing later is stale.
		const { data, error } = await bucket.list(INCOMING_PREFIX, {
			limit: SWEEP_PAGE_SIZE,
			sortBy: { column: "created_at", order: "asc" },
		});
		if (error) throw new Error(`Failed to list incoming: ${error.message}`);
		if (!data || data.length === 0) break;

		const stale = data
			.filter((object) => {
				const createdAt = object.created_at
					? Date.parse(object.created_at)
					: Number.NaN;
				return Number.isFinite(createdAt) && createdAt < cutoff;
			})
			.map((object) => `${INCOMING_PREFIX}/${object.name}`);
		if (stale.length === 0) break;

		const { error: removeError } = await bucket.remove(stale);
		if (removeError) {
			throw new Error(
				`Failed to remove stale incoming: ${removeError.message}`,
			);
		}
		removed += stale.length;
		// A short page, or one with fresh objects in it, was the last stale one.
		if (stale.length < SWEEP_PAGE_SIZE) break;
	}

	return removed;
}
