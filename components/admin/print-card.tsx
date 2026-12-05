"use client";

/* eslint-disable @next/next/no-img-element -- previews are local blob URLs, nothing for next/image to optimise. */

import {
	AlertCircle,
	Ban,
	Check,
	Loader2,
	MapPin,
	RotateCcw,
	X,
} from "lucide-react";
import {
	type CSSProperties,
	type KeyboardEvent,
	memo,
	useRef,
	useState,
} from "react";
import {
	type BatchLocation,
	isActiveStatus,
	type QueueItem,
} from "@/app/admin/photos/use-photo-upload-queue";
import {
	cameraName,
	exifSettings,
	formatBytes,
	frameNumber,
	shotDate,
	statusLabel,
} from "@/components/admin/upload-format";

/** A hand-placed lean for each print, repeating every few frames. */
const TILTS = [-1.4, 0.9, -0.5, 1.3, -1, 0.6];

type PrintCardProps = {
	item: QueueItem;
	index: number;
	/** The batch's place name, which this photo uses unless overridden. */
	batchPlace: string;
	/** Id of the datalist holding the known places. */
	placesListId: string;
	resolvePlace: (name: string) => BatchLocation;
	onRetry: (id: string) => void;
	onRemove: (id: string) => void;
	onOverride: (id: string, location: BatchLocation | null) => void;
};

function StatusIcon({ item }: { item: QueueItem }) {
	switch (item.status) {
		case "done":
			return <Check aria-hidden className="adm-status-icon" strokeWidth={3} />;
		case "failed":
			return <AlertCircle aria-hidden className="adm-status-icon" />;
		case "skipped":
			return <Ban aria-hidden className="adm-status-icon" />;
		case "queued":
		case "waiting":
			return <span aria-hidden className="adm-status-dot" />;
		default:
			return <Loader2 aria-hidden className="adm-status-icon animate-spin" />;
	}
}

/**
 * One photo in the queue as an instant print: the preview on top, and in the
 * chin its name, how much it shrank, what it was shot on and where it's
 * going. The status sits on a frosted pill over the image; while it's in
 * flight the image is fogged, and it develops (the fog lifts) once done.
 */
export const PrintCard = memo(function PrintCard({
	item,
	index,
	batchPlace,
	placesListId,
	resolvePlace,
	onRetry,
	onRemove,
	onOverride,
}: PrintCardProps) {
	const { file, status } = item;
	const active = isActiveStatus(status);
	const camera = cameraName(item.exif);
	const settings = exifSettings(item.exif);
	const date = shotDate(item.exif);
	const style = {
		"--tilt": `${TILTS[index % TILTS.length]}deg`,
		"--progress": status === "uploading" ? item.progress : 1,
	} as CSSProperties;

	return (
		<li className="adm-print" data-status={status} style={style}>
			<div className="adm-print-paper">
				<div className="adm-print-img">
					{item.thumbUrl ? (
						// biome-ignore lint/performance/noImgElement: a local blob preview, nothing for next/image to optimise.
						<img
							src={item.thumbUrl}
							alt=""
							className="adm-print-photo"
							decoding="async"
							draggable={false}
						/>
					) : (
						<span aria-hidden className="adm-print-blank">
							{status === "skipped" ? null : (
								<Loader2 className="adm-print-blank-icon animate-spin" />
							)}
						</span>
					)}
					<span aria-hidden className="adm-print-fog" />
					<span className="adm-print-status">
						<StatusIcon item={item} />
						<span className="tabular-nums">{statusLabel(item)}</span>
					</span>
					{active ? null : (
						<button
							type="button"
							onClick={() => onRemove(item.id)}
							className="adm-print-remove"
							aria-label={`Remove ${file.name}`}
						>
							<X aria-hidden className="size-4" strokeWidth={2.4} />
						</button>
					)}
					<span aria-hidden className="adm-print-bar">
						<span className="adm-print-bar-fill" />
					</span>
				</div>

				<div className="adm-print-chin">
					<p className="adm-print-head">
						<span className="adm-print-name" title={file.name}>
							{file.name}
						</span>
						<span aria-hidden className="adm-print-frame">
							{frameNumber(index)}
						</span>
					</p>
					<p className="adm-print-size tabular-nums">
						{formatBytes(file.size)}
						{item.preparedBytes !== null ? (
							<>
								<span aria-hidden className="adm-print-arrow">
									{" → "}
								</span>
								<span className="sr-only"> optimised to </span>
								<span className="adm-print-size-new">
									{formatBytes(item.preparedBytes)}
								</span>
							</>
						) : null}
					</p>

					{camera || item.exif?.lens ? (
						<p className="adm-print-gear">
							{[camera, item.exif?.lens].filter(Boolean).join(" · ")}
						</p>
					) : null}
					{settings.length > 0 || date ? (
						<ul className="adm-print-settings" aria-label="Shot settings">
							{settings.map((setting) => (
								<li key={setting} className="adm-chip">
									{setting}
								</li>
							))}
							{date ? <li className="adm-chip adm-chip-date">{date}</li> : null}
						</ul>
					) : null}

					<PlaceRow
						item={item}
						batchPlace={batchPlace}
						placesListId={placesListId}
						resolvePlace={resolvePlace}
						onOverride={onOverride}
					/>

					{status === "failed" || status === "skipped" ? (
						<div className="adm-print-problem">
							<p className="adm-print-reason" title={item.detail ?? undefined}>
								{item.message ?? "Something went wrong."}
							</p>
							{status === "failed" ? (
								<button
									type="button"
									onClick={() => onRetry(item.id)}
									className="adm-mini-btn"
								>
									<RotateCcw aria-hidden className="size-3.5" />
									Retry
									<span className="sr-only"> {file.name}</span>
								</button>
							) : null}
						</div>
					) : null}
				</div>
			</div>
		</li>
	);
});

/**
 * Where this photo is going. Before the batch starts it can be given its own
 * place; afterwards it shows the place it was sent with.
 */
function PlaceRow({
	item,
	batchPlace,
	placesListId,
	resolvePlace,
	onOverride,
}: Pick<
	PrintCardProps,
	"item" | "batchPlace" | "placesListId" | "resolvePlace" | "onOverride"
>) {
	const [editing, setEditing] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);
	// Enter or Escape closes the field; the blur that may follow must not
	// commit a second time.
	const closingRef = useRef(false);
	const inputId = `adm-place-${item.id}`;

	if (item.status === "skipped") return null;

	if (item.status !== "queued") {
		const name = item.location?.name;
		return name ? (
			<p className="adm-print-place">
				<MapPin aria-hidden className="adm-print-place-icon" />
				<span className="truncate">{name}</span>
			</p>
		) : null;
	}

	const override = item.locationOverride;

	const close = (commit: boolean) => {
		if (closingRef.current) return;
		closingRef.current = true;
		if (commit) {
			const value = inputRef.current?.value.trim() ?? "";
			onOverride(
				item.id,
				value && value !== batchPlace.trim() ? resolvePlace(value) : null,
			);
		}
		setEditing(false);
		requestAnimationFrame(() => triggerRef.current?.focus());
	};

	if (editing) {
		const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
			if (event.key === "Enter") {
				event.preventDefault();
				close(true);
			} else if (event.key === "Escape") {
				event.preventDefault();
				close(false);
			}
		};
		return (
			<div className="adm-print-place-edit">
				<label htmlFor={inputId} className="sr-only">
					Place for {item.file.name}
				</label>
				<MapPin aria-hidden className="adm-print-place-icon" />
				<input
					ref={inputRef}
					id={inputId}
					list={placesListId}
					defaultValue={override?.name ?? ""}
					placeholder={batchPlace || "Place"}
					// biome-ignore lint/a11y/noAutofocus: opened on purpose by the button it replaces.
					autoFocus
					onKeyDown={onKeyDown}
					onBlur={() => close(true)}
					className="adm-print-place-input"
				/>
			</div>
		);
	}

	return (
		<button
			ref={triggerRef}
			type="button"
			onClick={() => {
				closingRef.current = false;
				setEditing(true);
			}}
			className="adm-print-place adm-print-place-btn"
			data-own={override ? "" : undefined}
			aria-label={
				override
					? `Place: ${override.name}. Change the place for ${item.file.name}`
					: `Uses the batch place${batchPlace ? `, ${batchPlace}` : ""}. Give ${item.file.name} its own place`
			}
		>
			<MapPin aria-hidden className="adm-print-place-icon" />
			<span className="truncate">
				{override?.name ?? (batchPlace.trim() || "Batch place")}
			</span>
			{override ? null : <span className="adm-print-place-tag">batch</span>}
		</button>
	);
}
