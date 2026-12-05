"use client";

import exifr from "exifr";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MAX_UPLOAD_BYTES } from "@/lib/photography-constants";
import type { PhotoExif } from "@/lib/photography-exif";
import {
	isAcceptedPhotoFile,
	PhotoPrepareError,
	preparePhotoForUpload,
	putToSignedUrl,
	readPhotoExif,
	UndecodableImageError,
} from "@/lib/photography-upload-client";

const CONCURRENCY = 2;
/** Long edge of the preview the queue shows; plenty for a ~260px print. */
const THUMB_PX = 640;

export type QueueStatus =
	| "queued"
	| "waiting"
	| "preparing"
	| "uploading"
	| "processing"
	| "done"
	| "failed"
	| "skipped";

/** Why an item failed, so the page can word it and offer the right fix. */
export type QueueFailure =
	| "session"
	| "network"
	| "too-large"
	| "unsupported"
	| "location"
	| "missing"
	| "server";

export type BatchLocation = { name: string; slug: string };

export type QueueItem = {
	id: string;
	file: File;
	status: QueueStatus;
	/** Upload progress, 0-1. */
	progress: number;
	/** Readable reason for a failed or skipped item. */
	message: string | null;
	failure: QueueFailure | null;
	/** The raw error behind `message`, for a tooltip. */
	detail: string | null;
	preparedBytes: number | null;
	preparedWidth: number | null;
	preparedHeight: number | null;
	/** Object URL of a small preview, or null until (or unless) one is made. */
	thumbUrl: string | null;
	/** Set before the batch starts to give this photo its own place. */
	locationOverride: BatchLocation | null;
	// Work carried between attempts so a retry resumes at the failed step.
	prepared: Blob | null;
	exif: PhotoExif | null;
	incomingPath: string | null;
	location: BatchLocation | null;
};

const ACTIVE_STATUSES = new Set<QueueStatus>([
	"waiting",
	"preparing",
	"uploading",
	"processing",
]);

export function isActiveStatus(status: QueueStatus) {
	return ACTIVE_STATUSES.has(status);
}

type ApiErrorPayload = { error?: string; code?: string } | null;

async function readJson<T>(response: Response) {
	return (await response.json().catch(() => null)) as T | null;
}

/** An error already worded for people, tagged with what went wrong. */
class QueueError extends Error {
	constructor(
		readonly failure: QueueFailure,
		message: string,
		readonly detail: string | null = null,
	) {
		super(message);
	}
}

const MAX_UPLOAD_MB = Math.round(MAX_UPLOAD_BYTES / (1024 * 1024));

const READABLE: Record<QueueFailure, string> = {
	session: "Your session expired. Sign in again, then retry.",
	network: "Connection lost. Check your network, then retry.",
	"too-large": `This file is over the ${MAX_UPLOAD_MB} MB limit.`,
	unsupported: "This isn't a photo the site can read. Export it as a JPEG.",
	location: "The place name didn't work. Check it, then retry.",
	missing: "The upload went missing before processing. Retry to send it again.",
	server: "Something went wrong on the server. Retry in a moment.",
};

function queueError(failure: QueueFailure, detail: string | null) {
	return new QueueError(failure, READABLE[failure], detail);
}

/**
 * Maps an API error to a readable one. The routes answer `{ error, code }`;
 * the code decides the wording, the status is the fallback.
 */
function responseError(status: number, payload: ApiErrorPayload) {
	const code = payload?.code ?? null;
	const detail = [code, payload?.error ?? `HTTP ${status}`]
		.filter(Boolean)
		.join(": ");
	switch (code) {
		case "auth_missing":
		case "auth_denied":
			return queueError("session", detail);
		case "invalid_location":
			// The server's location messages are already plain ("Location name
			// is too long"), so show them as they are.
			return new QueueError(
				"location",
				payload?.error
					? `${payload.error.replace(/\.$/, "")}.`
					: READABLE.location,
				detail,
			);
		case "invalid_body":
		case "invalid_path":
			return new QueueError(
				"server",
				"The server turned this upload down. Retry to send it afresh.",
				detail,
			);
		case "file_too_large":
			return queueError("too-large", detail);
		case "unsupported_image":
			return queueError("unsupported", detail);
		case "upload_url_failed":
			return new QueueError(
				"server",
				"Couldn't start the upload. Retry in a moment.",
				detail,
			);
		case "process_failed":
			return queueError("server", detail);
	}
	if (status === 401 || status === 403) return queueError("session", detail);
	if (status === 413) return queueError("too-large", detail);
	if (status === 415) return queueError("unsupported", detail);
	return queueError("server", detail);
}

/** Wraps anything thrown during an attempt in a readable QueueError. */
function toQueueError(error: unknown): QueueError {
	if (error instanceof QueueError) return error;
	const detail = error instanceof Error ? error.message : String(error);
	// fetch rejects with a TypeError when the request never gets out.
	if (error instanceof TypeError) return queueError("network", detail);
	// The storage PUT rejects with its HTTP status (0 when the network drops).
	const status =
		error && typeof error === "object" && "status" in error
			? Number((error as { status: unknown }).status)
			: null;
	if (status === 0) return queueError("network", detail);
	if (status === 413) return queueError("too-large", detail);
	if (status === 400 || status === 401 || status === 403) {
		// A signed upload URL that has expired: a retry asks for a new one.
		return new QueueError(
			"server",
			"The upload link expired. Retry to get a fresh one.",
			detail,
		);
	}
	if (typeof navigator !== "undefined" && navigator.onLine === false) {
		return queueError("network", detail);
	}
	return queueError("server", detail);
}

async function canvasToBlob(bitmap: ImageBitmap) {
	const canvas = document.createElement("canvas");
	canvas.width = bitmap.width;
	canvas.height = bitmap.height;
	canvas.getContext("2d")?.drawImage(bitmap, 0, 0);
	const blob = await new Promise<Blob | null>((resolve) =>
		canvas.toBlob(resolve, "image/jpeg", 0.82),
	);
	canvas.width = 0;
	canvas.height = 0;
	return blob;
}

/**
 * A small preview for the queue. Decoding a 40MP camera file per <img> would
 * hold hundreds of MB, so each file is shrunk once, one at a time. Browsers
 * that can't decode the file (HEIC outside Safari) fall back to the embedded
 * EXIF thumbnail, if there is one.
 */
async function makeThumbnail(file: File): Promise<string | null> {
	try {
		const bitmap = await createImageBitmap(file, {
			imageOrientation: "from-image",
			resizeWidth: THUMB_PX,
			resizeQuality: "medium",
		});
		try {
			const blob = await canvasToBlob(bitmap);
			if (blob) return URL.createObjectURL(blob);
		} finally {
			bitmap.close();
		}
	} catch {
		// Try the embedded thumbnail below.
	}
	try {
		return (await exifr.thumbnailUrl(file)) ?? null;
	} catch {
		return null;
	}
}

function revoke(url: string | null) {
	if (url?.startsWith("blob:")) URL.revokeObjectURL(url);
}

export function usePhotoUploadQueue(
	getAccessToken: () => Promise<string | null>,
) {
	const [items, setItems] = useState<QueueItem[]>([]);
	// Mirrors `items` synchronously, so async workers always read fresh state.
	const itemsRef = useRef<QueueItem[]>([]);
	const pendingRef = useRef<string[]>([]);
	const activeRef = useRef(0);
	// Previews are made one at a time, in the order files were added.
	const thumbChainRef = useRef<Promise<void>>(Promise.resolve());
	const mountedRef = useRef(true);

	const commit = useCallback(
		(update: (current: QueueItem[]) => QueueItem[]) => {
			itemsRef.current = update(itemsRef.current);
			setItems(itemsRef.current);
		},
		[],
	);

	const patch = useCallback(
		(id: string, changes: Partial<QueueItem>) => {
			commit((current) =>
				current.map((item) =>
					item.id === id ? { ...item, ...changes } : item,
				),
			);
		},
		[commit],
	);

	const find = useCallback(
		(id: string) => itemsRef.current.find((item) => item.id === id),
		[],
	);

	useEffect(() => {
		mountedRef.current = true;
		return () => {
			mountedRef.current = false;
			for (const item of itemsRef.current) revoke(item.thumbUrl);
		};
	}, []);

	const authorizedPost = useCallback(
		async (url: string, body: unknown) => {
			const token = await getAccessToken();
			if (!token) throw queueError("session", "No access token");
			return fetch(url, {
				method: "POST",
				headers: {
					Authorization: `Bearer ${token}`,
					"Content-Type": "application/json",
				},
				body: JSON.stringify(body),
			});
		},
		[getAccessToken],
	);

	const runItem = useCallback(
		async (id: string) => {
			const initial = find(id);
			if (!initial?.location) return;
			const location = initial.location;

			try {
				let prepared = initial.prepared;
				let exif = initial.exif;
				if (!prepared) {
					patch(id, {
						status: "preparing",
						message: null,
						failure: null,
						detail: null,
						progress: 0,
					});
					const [result, readExif] = await Promise.all([
						preparePhotoForUpload(initial.file),
						exif ?? readPhotoExif(initial.file),
					]);
					prepared = result.blob;
					exif = readExif;
					patch(id, {
						prepared,
						exif,
						preparedBytes: prepared.size,
						preparedWidth: result.width,
						preparedHeight: result.height,
					});
				}
				if (!exif) {
					exif = await readPhotoExif(initial.file);
					patch(id, { exif });
				}

				// A second pass only happens if the incoming object vanished
				// between upload and processing, e.g. swept after a long pause.
				for (let attempt = 0; attempt < 2; attempt += 1) {
					let incomingPath = find(id)?.incomingPath ?? null;

					if (!incomingPath) {
						patch(id, {
							status: "uploading",
							progress: 0,
							message: null,
							failure: null,
							detail: null,
						});
						const urlResponse = await authorizedPost(
							"/api/admin/photos/upload-url",
							{},
						);
						const urlPayload = await readJson<
							{ path?: string; signedUrl?: string } & ApiErrorPayload
						>(urlResponse);
						if (!urlResponse.ok) {
							throw responseError(urlResponse.status, urlPayload);
						}
						if (!urlPayload?.path || !urlPayload.signedUrl) {
							throw queueError("server", "Upload URL response was incomplete");
						}
						await putToSignedUrl(urlPayload.signedUrl, prepared, (fraction) =>
							patch(id, { progress: fraction }),
						);
						incomingPath = urlPayload.path;
						patch(id, { incomingPath, progress: 1 });
					}

					patch(id, { status: "processing", message: null });
					const response = await authorizedPost("/api/admin/photos/process", {
						incomingPath,
						locationName: location.name,
						locationSlug: location.slug,
						exif,
					});
					const payload = await readJson<ApiErrorPayload>(response);

					if (response.status === 404 && payload?.code === "incoming_missing") {
						patch(id, { incomingPath: null });
						continue;
					}
					if (!response.ok) {
						// Rejected input is deleted server-side, and a path the server
						// refused won't pass next time either: upload afresh on retry.
						if (
							response.status === 413 ||
							response.status === 415 ||
							payload?.code === "invalid_path"
						) {
							patch(id, { incomingPath: null });
						}
						throw responseError(response.status, payload);
					}

					patch(id, {
						status: "done",
						message: null,
						failure: null,
						detail: null,
						prepared: null,
						incomingPath: null,
					});
					return;
				}

				throw queueError("missing", "Uploaded file went missing twice");
			} catch (error) {
				// Undecodable, or decoded but not re-encodable (PhotoPrepareError,
				// `prepare_unsupported`): retrying in this browser won't help, and
				// the original is never sent in its place.
				if (error instanceof UndecodableImageError) {
					patch(id, {
						status: "skipped",
						message: error.message,
						failure: "unsupported",
						detail:
							error instanceof PhotoPrepareError
								? [error.code, error.detail].filter(Boolean).join(": ")
								: error.message,
					});
					return;
				}
				const readable = toQueueError(error);
				patch(id, {
					status: "failed",
					message: readable.message,
					failure: readable.failure,
					detail: readable.detail,
				});
			}
		},
		[authorizedPost, find, patch],
	);

	const pump = useCallback(() => {
		// A named inner function so each finished item can start the next one.
		const next = () => {
			while (activeRef.current < CONCURRENCY && pendingRef.current.length > 0) {
				const id = pendingRef.current.shift();
				if (!id) break;
				activeRef.current += 1;
				void runItem(id).finally(() => {
					activeRef.current -= 1;
					next();
				});
			}
		};
		next();
	}, [runItem]);

	/** Reads EXIF and makes the preview for newly added files, in order. */
	const describe = useCallback(
		(additions: QueueItem[]) => {
			for (const item of additions) {
				if (item.status === "skipped") continue;
				void readPhotoExif(item.file).then((exif) => {
					const current = find(item.id);
					// A started upload reads its own copy; don't race it.
					if (current && !current.exif) patch(item.id, { exif });
				});
				thumbChainRef.current = thumbChainRef.current.then(async () => {
					if (!mountedRef.current || !find(item.id)) return;
					const url = await makeThumbnail(item.file);
					if (!mountedRef.current || !find(item.id)) {
						revoke(url);
						return;
					}
					patch(item.id, { thumbUrl: url });
				});
			}
		},
		[find, patch],
	);

	const addFiles = useCallback(
		(files: Iterable<File>) => {
			const additions: QueueItem[] = [];
			for (const file of files) {
				const accepted = isAcceptedPhotoFile(file);
				additions.push({
					id: crypto.randomUUID(),
					file,
					status: accepted ? "queued" : "skipped",
					progress: 0,
					message: accepted ? null : "Only JPEG or HEIC photos can go up.",
					failure: accepted ? null : "unsupported",
					detail: accepted ? null : file.type || "Unknown type",
					preparedBytes: null,
					preparedWidth: null,
					preparedHeight: null,
					thumbUrl: null,
					locationOverride: null,
					prepared: null,
					exif: null,
					incomingPath: null,
					location: null,
				});
			}
			if (additions.length === 0) return;
			commit((current) => [...current, ...additions]);
			describe(additions);
		},
		[commit, describe],
	);

	/**
	 * Starts every queued file. Each takes its own place if it has one,
	 * otherwise the batch's, as the fields are now.
	 */
	const start = useCallback(
		(batch: BatchLocation | null) => {
			const ids = itemsRef.current
				.filter(
					(item) =>
						item.status === "queued" && (item.locationOverride ?? batch),
				)
				.map((item) => item.id);
			if (ids.length === 0) return;
			commit((current) =>
				current.map((item) =>
					ids.includes(item.id)
						? {
								...item,
								status: "waiting",
								location: item.locationOverride ?? batch,
							}
						: item,
				),
			);
			pendingRef.current.push(...ids);
			pump();
		},
		[commit, pump],
	);

	/** Gives one queued photo its own place; null puts it back on the batch's. */
	const setLocationOverride = useCallback(
		(id: string, location: BatchLocation | null) => {
			if (find(id)?.status !== "queued") return;
			patch(id, { locationOverride: location });
		},
		[find, patch],
	);

	const retry = useCallback(
		(id: string) => {
			const item = find(id);
			if (item?.status !== "failed") return;
			patch(id, { status: "waiting", message: null, failure: null });
			pendingRef.current.push(id);
			pump();
		},
		[find, patch, pump],
	);

	const retryFailed = useCallback(() => {
		for (const item of itemsRef.current) {
			if (item.status === "failed") retry(item.id);
		}
	}, [retry]);

	const remove = useCallback(
		(id: string) => {
			const item = find(id);
			if (!item || isActiveStatus(item.status)) return;
			revoke(item.thumbUrl);
			commit((current) => current.filter((entry) => entry.id !== id));
		},
		[commit, find],
	);

	const clearFinished = useCallback(() => {
		const finished = (item: QueueItem) =>
			item.status === "done" || item.status === "skipped";
		for (const item of itemsRef.current) {
			if (finished(item)) revoke(item.thumbUrl);
		}
		commit((current) => current.filter((item) => !finished(item)));
	}, [commit]);

	const counts = useMemo(() => {
		const tally: Record<QueueStatus, number> = {
			queued: 0,
			waiting: 0,
			preparing: 0,
			uploading: 0,
			processing: 0,
			done: 0,
			failed: 0,
			skipped: 0,
		};
		for (const item of items) tally[item.status] += 1;
		return tally;
	}, [items]);

	const isRunning = items.some((item) => isActiveStatus(item.status));

	return {
		items,
		counts,
		isRunning,
		addFiles,
		start,
		setLocationOverride,
		retry,
		retryFailed,
		remove,
		clearFinished,
	};
}

export type PhotoUploadQueue = ReturnType<typeof usePhotoUploadQueue>;
