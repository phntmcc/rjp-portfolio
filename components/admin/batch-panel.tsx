"use client";

import { ArrowRight, Loader2, RotateCcw } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useId } from "react";
import type {
	PhotoUploadQueue,
	QueueItem,
} from "@/app/admin/photos/use-photo-upload-queue";
import { DoneBurst } from "@/components/admin/done-burst";
import {
	type ExistingLocation,
	formatBytes,
	plural,
	slugifyPlace,
} from "@/components/admin/upload-format";
import { TextRoll } from "@/components/ui/text-roll";

const MAX_PLACE_PILLS = 8;

/** How far along one started photo is, 0-1, for the batch bar. */
function itemWeight(item: QueueItem) {
	switch (item.status) {
		case "done":
		case "failed":
			return 1;
		case "processing":
			return 0.85;
		case "uploading":
			return 0.15 + item.progress * 0.65;
		case "preparing":
			return 0.08;
		default:
			return 0;
	}
}

type BatchPanelProps = {
	queue: Pick<
		PhotoUploadQueue,
		"items" | "counts" | "isRunning" | "retryFailed" | "clearFinished"
	>;
	place: string;
	onPlaceChange: (value: string) => void;
	slug: string;
	onSlugChange: (value: string) => void;
	/** The slug the batch will be filed under, after matching known places. */
	resolvedSlug: string;
	places: ExistingLocation[];
	/** Every queued photo has a place (its own or the batch's). */
	ready: boolean;
	onStart: () => void;
	onSignInAgain: () => void;
};

/**
 * The batch, in one card: where the photos were taken (with the places
 * already on the site as pills), then the tally, the bar and the button.
 * When everything is up it turns into the "all done" note.
 */
export function BatchPanel({
	queue,
	place,
	onPlaceChange,
	slug,
	onSlugChange,
	resolvedSlug,
	places,
	ready,
	onStart,
	onSignInAgain,
}: BatchPanelProps) {
	const { items, counts, isRunning } = queue;
	const hintId = useId();
	const queued = counts.queued;
	const live = items.filter((item) => item.status !== "skipped");
	const started = live.filter((item) => item.status !== "queued");
	const finished = counts.done + counts.failed;
	const allDone =
		!isRunning && queued === 0 && counts.done > 0 && counts.failed === 0;
	const sessionExpired = items.some(
		(item) => item.status === "failed" && item.failure === "session",
	);

	const originalBytes = live.reduce((sum, item) => sum + item.file.size, 0);
	const preparedBytes = live.reduce(
		(sum, item) => sum + (item.preparedBytes ?? 0),
		0,
	);
	const allPrepared =
		live.length > 0 && live.every((item) => item.preparedBytes !== null);
	const progress =
		started.length > 0
			? started.reduce((sum, item) => sum + itemWeight(item), 0) /
				started.length
			: 0;

	const query = place.trim().toLowerCase();
	const pills = (
		query
			? places.filter((entry) => entry.name.toLowerCase().includes(query))
			: places
	).slice(0, MAX_PLACE_PILLS);

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (ready && queued > 0) onStart();
	};

	const buttonLabel =
		queued > 0
			? started.length > 0
				? `Upload ${queued} more`
				: `Upload ${plural(queued, "photo")}`
			: isRunning
				? `Uploading ${finished} of ${started.length}`
				: "Upload photos";

	if (allDone) {
		const href = resolvedSlug
			? `/photography?location=${encodeURIComponent(resolvedSlug)}`
			: "/photography";
		return (
			<aside className="adm-batch" aria-labelledby="adm-done-title">
				<div className="adm-done">
					<h2 id="adm-done-title" className="adm-done-title font-display">
						<span className="adm-done-word">All developed.</span>
						<DoneBurst />
					</h2>
					<p className="adm-done-copy">
						{plural(counts.done, "photo")} {counts.done === 1 ? "is" : "are"}{" "}
						live on the photography page.
						{allPrepared
							? ` ${formatBytes(originalBytes)} went up as ${formatBytes(preparedBytes)}.`
							: ""}
					</p>
					<div className="adm-done-actions">
						<Link
							href={href}
							className="pg-btn pg-btn-primary adm-btn-block roll-trigger"
						>
							<TextRoll>See them live</TextRoll>
							<ArrowRight
								aria-hidden
								className="pg-btn-arrow pg-btn-arrow-right"
							/>
						</Link>
						<button
							type="button"
							onClick={queue.clearFinished}
							className="pg-btn adm-btn-block roll-trigger"
						>
							<TextRoll>Start a new batch</TextRoll>
						</button>
					</div>
				</div>
			</aside>
		);
	}

	return (
		<aside className="adm-batch" aria-labelledby="adm-batch-title">
			<h2 id="adm-batch-title" className="adm-batch-title">
				This batch
			</h2>
			<form onSubmit={handleSubmit} className="adm-batch-form">
				<div className="adm-field">
					<label htmlFor="adm-place" className="adm-label">
						Where were these taken?
					</label>
					<input
						id="adm-place"
						value={place}
						onChange={(event) => onPlaceChange(event.target.value)}
						autoComplete="off"
						maxLength={120}
						className="adm-input"
						placeholder="Toronto, ON"
					/>
				</div>

				{pills.length > 0 ? (
					<fieldset className="adm-places">
						<legend className="sr-only">Places already on the site</legend>
						{pills.map((entry) => {
							const pressed = entry.name.toLowerCase() === query;
							return (
								<button
									key={entry.slug}
									type="button"
									aria-pressed={pressed}
									onClick={() => onPlaceChange(pressed ? "" : entry.name)}
									className="adm-place-pill"
								>
									{entry.name}
								</button>
							);
						})}
					</fieldset>
				) : null}

				<div className="adm-field adm-field-slug">
					<label htmlFor="adm-slug" className="adm-label adm-label-small">
						Filter slug <span className="adm-optional">optional</span>
					</label>
					<input
						id="adm-slug"
						value={slug}
						onChange={(event) => onSlugChange(event.target.value)}
						autoComplete="off"
						spellCheck={false}
						maxLength={120}
						className="adm-input adm-input-small"
						placeholder={resolvedSlug || slugifyPlace(place) || "toronto-on"}
					/>
				</div>

				<div className="adm-tally" aria-live="off">
					<p className="adm-tally-count font-display">
						{live.length > 0 ? plural(live.length, "photo") : "No photos yet"}
					</p>
					<p className="adm-tally-meta tabular-nums">
						{live.length === 0
							? "Drop some in to start a batch."
							: allPrepared
								? `${formatBytes(originalBytes)} → ${formatBytes(preparedBytes)}`
								: `${formatBytes(originalBytes)} of originals`}
					</p>
					{started.length > 0 ? (
						<>
							<div
								className="adm-tally-bar"
								role="progressbar"
								aria-label="Batch progress"
								aria-valuemin={0}
								aria-valuemax={100}
								aria-valuenow={Math.round(progress * 100)}
							>
								<span
									className="adm-tally-bar-fill"
									style={{ transform: `scaleX(${progress})` }}
								/>
							</div>
							<p className="adm-tally-meta tabular-nums">
								{counts.done} of {started.length} done
								{counts.failed > 0 ? (
									<span className="adm-tally-failed">
										{" · "}
										{counts.failed} failed
									</span>
								) : null}
								{counts.skipped > 0 ? ` · ${counts.skipped} skipped` : ""}
							</p>
						</>
					) : null}
				</div>

				{sessionExpired ? (
					<div className="adm-notice" role="alert">
						<p>Your session expired, so the upload stopped.</p>
						<button
							type="button"
							onClick={onSignInAgain}
							className="adm-mini-btn"
						>
							Sign in again
						</button>
					</div>
				) : null}

				<button
					type="submit"
					disabled={!ready || queued === 0}
					aria-describedby={!ready && queued > 0 ? hintId : undefined}
					className="pg-btn pg-btn-primary adm-btn-block roll-trigger"
				>
					{isRunning && queued === 0 ? (
						<>
							<Loader2 aria-hidden className="size-[1em] animate-spin" />
							<span className="tabular-nums">{buttonLabel}</span>
						</>
					) : (
						<TextRoll>{buttonLabel}</TextRoll>
					)}
				</button>
				{!ready && queued > 0 ? (
					<p id={hintId} className="adm-hint">
						Add a place first, for the batch or for each photo.
					</p>
				) : null}

				{counts.failed > 0 || counts.done + counts.skipped > 0 ? (
					<div className="adm-batch-secondary">
						{counts.failed > 0 ? (
							<button
								type="button"
								onClick={queue.retryFailed}
								className="adm-mini-btn"
							>
								<RotateCcw aria-hidden className="size-3.5" />
								Retry {counts.failed} failed
							</button>
						) : null}
						{counts.done + counts.skipped > 0 ? (
							<button
								type="button"
								onClick={queue.clearFinished}
								className="adm-mini-btn adm-mini-btn-quiet"
							>
								Clear finished
							</button>
						) : null}
					</div>
				) : null}
			</form>
		</aside>
	);
}
