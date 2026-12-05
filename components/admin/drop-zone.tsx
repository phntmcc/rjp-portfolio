"use client";

import { type CSSProperties, useRef } from "react";
import { PHOTO_FILE_ACCEPT } from "@/lib/photography-upload-client";

const tilt = (n: number) => ({ "--n": n }) as CSSProperties;

type DropZoneProps = {
	onFiles: (files: File[]) => void;
	/** Files are being dragged somewhere over the window. */
	dragging: boolean;
	/** Photos are already queued: a shorter "add more" strip. */
	compact: boolean;
};

/**
 * The way in: a big sand panel to drop a shoot on, or to click (tap, on a
 * phone, which opens the photo picker with multi-select). Drops anywhere on
 * the page land here too; the screen handles those.
 */
export function DropZone({ onFiles, dragging, compact }: DropZoneProps) {
	const inputRef = useRef<HTMLInputElement>(null);

	return (
		<div
			className="adm-drop"
			data-dragging={dragging ? "" : undefined}
			data-compact={compact ? "" : undefined}
		>
			<button
				type="button"
				className="adm-drop-btn"
				onClick={() => inputRef.current?.click()}
				aria-describedby="adm-drop-hint"
			>
				<span aria-hidden className="adm-drop-fan">
					<span className="adm-drop-print" style={tilt(-1)} />
					<span className="adm-drop-print" style={tilt(1)} />
					<span className="adm-drop-print" style={tilt(0)}>
						<span className="adm-drop-plus" />
					</span>
				</span>
				<span className="adm-drop-text">
					<span className="adm-drop-title font-display">
						<span className="adm-drop-when-idle">
							{compact ? "Add more photos" : "Drop a shoot here"}
						</span>
						<span aria-hidden className="adm-drop-when-drag">
							Let go to add them
						</span>
					</span>
					<span id="adm-drop-hint" className="adm-drop-hint">
						<span className="adm-drop-fine">
							or click to choose. Pasting works too.
						</span>
						<span className="adm-drop-touch">
							Tap to pick from your photos.
						</span>{" "}
						JPEG or HEIC, any size.
					</span>
				</span>
			</button>
			<input
				ref={inputRef}
				type="file"
				accept={PHOTO_FILE_ACCEPT}
				multiple
				tabIndex={-1}
				aria-hidden
				className="sr-only"
				onChange={(event) => {
					onFiles(Array.from(event.target.files ?? []));
					// Lets the same file be picked again after removing it.
					event.target.value = "";
				}}
			/>
		</div>
	);
}
