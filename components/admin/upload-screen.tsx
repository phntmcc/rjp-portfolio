"use client";

import { LogOut, WifiOff } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
	type BatchLocation,
	isActiveStatus,
	type PhotoUploadQueue,
	type QueueItem,
} from "@/app/admin/photos/use-photo-upload-queue";
import { step } from "@/components/admin/admin-card";
import { BatchPanel } from "@/components/admin/batch-panel";
import { DropZone } from "@/components/admin/drop-zone";
import { PrintCard } from "@/components/admin/print-card";
import {
	type ExistingLocation,
	plural,
} from "@/components/admin/upload-format";
import { useLeaveGuard } from "@/components/admin/use-leave-guard";
import { UPLOAD_SOURCE_MAX_PX } from "@/lib/photography-constants";

const PLACES_LIST_ID = "adm-places";

type UploadScreenProps = {
	userEmail: string;
	onSignOut: () => void;
	queue: PhotoUploadQueue;
	places: ExistingLocation[];
	/** Pre-fills the batch place (the dev preview uses it). */
	initialPlace?: string;
};

function hasFiles(event: DragEvent) {
	return Array.from(event.dataTransfer?.types ?? []).includes("Files");
}

/**
 * What the status changes since last time add up to, for screen readers:
 * each failure by name, then the batch's progress or its end.
 */
function describeChanges(
	previous: Map<string, QueueItem["status"]>,
	items: QueueItem[],
	wasRunning: boolean,
	isRunning: boolean,
) {
	const parts: string[] = [];
	let newlyDone = 0;
	for (const item of items) {
		const before = previous.get(item.id);
		if (!before || before === item.status) continue;
		if (
			item.status === "failed" ||
			(item.status === "skipped" && before !== "queued")
		) {
			parts.push(
				`${item.file.name} ${item.status}. ${item.message ?? ""}`.trim(),
			);
		}
		if (item.status === "done") newlyDone += 1;
	}
	const started = items.filter(
		(item) => item.status !== "queued" && item.status !== "skipped",
	);
	const done = started.filter((item) => item.status === "done").length;
	const failed = started.filter((item) => item.status === "failed").length;
	if (wasRunning && !isRunning && started.length > 0) {
		parts.push(
			failed > 0
				? `Batch finished. ${done} uploaded, ${failed} failed.`
				: `All ${plural(done, "photo")} uploaded.`,
		);
	} else if (newlyDone > 0) {
		parts.push(`${done} of ${started.length} done.`);
	}
	return parts.join(" ");
}

/**
 * The signed-in admin: a sand drop zone, the batch card (sticky beside the
 * queue on wide screens) and the queue as a contact sheet of prints. Files
 * dropped or pasted anywhere on the page join the queue.
 */
export function UploadScreen({
	userEmail,
	onSignOut,
	queue,
	places,
	initialPlace = "",
}: UploadScreenProps) {
	const [place, setPlace] = useState(initialPlace);
	const [slug, setSlug] = useState("");
	const [dragging, setDragging] = useState(false);
	const [online, setOnline] = useState(true);
	const [announcement, setAnnouncement] = useState("");
	const { items, counts, isRunning, addFiles } = queue;

	useLeaveGuard(isRunning);

	const resolvePlace = useCallback(
		(name: string): BatchLocation => {
			const trimmed = name.trim();
			const known = places.find(
				(entry) => entry.name.toLowerCase() === trimmed.toLowerCase(),
			);
			return known
				? { name: known.name, slug: known.slug }
				: { name: trimmed, slug: "" };
		},
		[places],
	);

	const batchLocation = useMemo<BatchLocation | null>(() => {
		if (!place.trim()) return null;
		const resolved = resolvePlace(place);
		return { name: resolved.name, slug: slug.trim() || resolved.slug };
	}, [place, slug, resolvePlace]);

	const ready = items.every(
		(item) =>
			item.status !== "queued" || item.locationOverride || batchLocation,
	);

	const handleFiles = useCallback(
		(files: File[]) => {
			if (files.length === 0) return;
			addFiles(files);
			setAnnouncement(`Added ${plural(files.length, "photo")}.`);
		},
		[addFiles],
	);

	// Drops and pastes anywhere on the page. Without this, a file dropped a
	// little outside the zone would make the browser open it and leave.
	useEffect(() => {
		let depth = 0;
		const onDragEnter = (event: DragEvent) => {
			if (!hasFiles(event)) return;
			depth += 1;
			setDragging(true);
		};
		const onDragOver = (event: DragEvent) => {
			if (!hasFiles(event)) return;
			event.preventDefault();
			if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
		};
		const onDragLeave = (event: DragEvent) => {
			if (!hasFiles(event)) return;
			depth = Math.max(0, depth - 1);
			if (depth === 0) setDragging(false);
		};
		const onDrop = (event: DragEvent) => {
			if (!hasFiles(event)) return;
			event.preventDefault();
			depth = 0;
			setDragging(false);
			handleFiles(Array.from(event.dataTransfer?.files ?? []));
		};
		const onPaste = (event: ClipboardEvent) => {
			const files = Array.from(event.clipboardData?.files ?? []);
			if (files.length === 0) return;
			event.preventDefault();
			handleFiles(files);
		};
		window.addEventListener("dragenter", onDragEnter);
		window.addEventListener("dragover", onDragOver);
		window.addEventListener("dragleave", onDragLeave);
		window.addEventListener("drop", onDrop);
		window.addEventListener("paste", onPaste);
		return () => {
			window.removeEventListener("dragenter", onDragEnter);
			window.removeEventListener("dragover", onDragOver);
			window.removeEventListener("dragleave", onDragLeave);
			window.removeEventListener("drop", onDrop);
			window.removeEventListener("paste", onPaste);
		};
	}, [handleFiles]);

	useEffect(() => {
		const sync = () => setOnline(navigator.onLine);
		sync();
		window.addEventListener("online", sync);
		window.addEventListener("offline", sync);
		return () => {
			window.removeEventListener("online", sync);
			window.removeEventListener("offline", sync);
		};
	}, []);

	// Status changes, read out politely (never every progress tick).
	const statusesRef = useRef(new Map<string, QueueItem["status"]>());
	const runningRef = useRef(isRunning);
	useEffect(() => {
		const message = describeChanges(
			statusesRef.current,
			items,
			runningRef.current,
			isRunning,
		);
		statusesRef.current = new Map(items.map((item) => [item.id, item.status]));
		runningRef.current = isRunning;
		if (message) setAnnouncement(message);
	}, [items, isRunning]);

	const start = () => queue.start(batchLocation);
	const live = items.filter((item) => item.status !== "skipped").length;
	const active = items.filter((item) => isActiveStatus(item.status)).length;

	return (
		<div className="adm-screen">
			<header className="adm-head">
				<div className="adm-head-copy">
					<h1 className="adm-title font-display">
						<span className="hero-word" style={step(0)}>
							Darkroom.
						</span>
					</h1>
					<p className="adm-lede enter-soft" style={step(1)}>
						Drop a shoot, tag the place, and it lands on the photography page.
						Each file is shrunk to {UPLOAD_SOURCE_MAX_PX}px in the browser and
						keeps its camera settings, never its location.
					</p>
				</div>
				<div className="adm-account enter-soft" style={step(2)}>
					<span className="adm-account-email" title={userEmail}>
						{userEmail}
					</span>
					<button type="button" onClick={onSignOut} className="adm-mini-btn">
						<LogOut aria-hidden className="size-3.5" />
						Sign out
					</button>
				</div>
			</header>

			{online ? null : (
				<p className="adm-offline" role="status">
					<WifiOff aria-hidden className="size-4" />
					You&rsquo;re offline. Uploads will pause on errors until you
					reconnect, then retry them.
				</p>
			)}

			<div
				className="adm-layout"
				data-empty={items.length === 0 ? "" : undefined}
			>
				<div className="adm-layout-drop enter-soft" style={step(3)}>
					<DropZone
						onFiles={handleFiles}
						dragging={dragging}
						compact={items.length > 0}
					/>
				</div>

				<div className="adm-layout-batch enter-soft" style={step(4)}>
					<BatchPanel
						queue={queue}
						place={place}
						onPlaceChange={setPlace}
						slug={slug}
						onSlugChange={setSlug}
						resolvedSlug={batchLocation?.slug ?? ""}
						places={places}
						ready={ready}
						onStart={start}
						onSignInAgain={onSignOut}
					/>
				</div>

				{items.length > 0 ? (
					<section
						className="adm-layout-queue"
						aria-labelledby="adm-sheet-title"
					>
						<div className="adm-sheet-head">
							<h2 id="adm-sheet-title" className="adm-sheet-title font-display">
								Contact sheet
							</h2>
							<p className="adm-sheet-meta tabular-nums">
								{plural(live, "frame")}
								{active > 0 ? ` · ${active} in flight` : ""}
								{counts.done > 0 ? ` · ${counts.done} done` : ""}
							</p>
						</div>
						<ul className="adm-sheet">
							{items.map((item, index) => (
								<PrintCard
									key={item.id}
									item={item}
									index={index}
									batchPlace={place}
									placesListId={PLACES_LIST_ID}
									resolvePlace={resolvePlace}
									onRetry={queue.retry}
									onRemove={queue.remove}
									onOverride={queue.setLocationOverride}
								/>
							))}
						</ul>
					</section>
				) : null}
			</div>

			<datalist id={PLACES_LIST_ID}>
				{places.map((entry) => (
					<option key={entry.slug} value={entry.name} />
				))}
			</datalist>
			<p aria-live="polite" className="sr-only">
				{announcement}
			</p>
		</div>
	);
}
