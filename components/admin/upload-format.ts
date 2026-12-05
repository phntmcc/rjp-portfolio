import type { QueueItem } from "@/app/admin/photos/use-photo-upload-queue";
import type { PhotoExif } from "@/lib/photography-exif";

export type ExistingLocation = { name: string; slug: string };

export function formatBytes(bytes: number) {
	if (bytes >= 1024 * 1024 * 1024) {
		return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
	}
	if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
	return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** Mirrors the server's slug rule, to preview the slug a name will get. */
export function slugifyPlace(value: string) {
	return value
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "")
		.slice(0, 120);
}

/** "FUJIFILM" + "X-T5" reads as "Fujifilm X-T5"; a model that names its make stays as is. */
export function cameraName(exif: PhotoExif | null) {
	if (!exif) return null;
	const model = exif.cameraModel?.trim() ?? "";
	const make = exif.cameraMake?.trim() ?? "";
	if (!model) return make ? titleCase(make) : null;
	if (!make || model.toLowerCase().startsWith(make.toLowerCase().split(" ")[0]))
		return model;
	return `${titleCase(make.split(" ")[0])} ${model}`;
}

function titleCase(value: string) {
	if (value.length <= 3) return value;
	return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function formatShutter(seconds: number) {
	if (seconds >= 1) return `${Number(seconds.toFixed(1))}s`;
	return `1/${Math.round(1 / seconds)}s`;
}

/** The shot's settings as chips: "33mm", "f/1.4", "1/250s", "ISO 400". */
export function exifSettings(exif: PhotoExif | null) {
	if (!exif) return [];
	const settings: string[] = [];
	if (exif.focalLength) settings.push(`${Math.round(exif.focalLength)}mm`);
	if (exif.fNumber) settings.push(`f/${Number(exif.fNumber.toFixed(1))}`);
	if (exif.exposureTime) settings.push(formatShutter(exif.exposureTime));
	if (exif.iso) settings.push(`ISO ${Math.round(exif.iso)}`);
	return settings;
}

const SHOT_DATE = new Intl.DateTimeFormat("en-CA", {
	month: "short",
	day: "numeric",
	year: "numeric",
});

export function shotDate(exif: PhotoExif | null) {
	if (!exif?.shotAt) return null;
	const date = new Date(exif.shotAt);
	return Number.isNaN(date.valueOf()) ? null : SHOT_DATE.format(date);
}

export function statusLabel(item: Pick<QueueItem, "status" | "progress">) {
	switch (item.status) {
		case "queued":
			return "Ready";
		case "waiting":
			return "In line";
		case "preparing":
			return "Optimising";
		case "uploading":
			return `Uploading ${Math.round(item.progress * 100)}%`;
		case "processing":
			return "Processing";
		case "done":
			return "Done";
		case "failed":
			return "Failed";
		case "skipped":
			return "Skipped";
	}
}

/** Film-edge frame number: 0 becomes "01". */
export function frameNumber(index: number) {
	return String(index + 1).padStart(2, "0");
}

export function plural(count: number, one: string, many = `${one}s`) {
	return `${count} ${count === 1 ? one : many}`;
}
