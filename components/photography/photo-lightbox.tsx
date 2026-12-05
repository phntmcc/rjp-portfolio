"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
	type ReactNode,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { createPortal } from "react-dom";
import { PhotoExifPanel } from "@/components/photography/photo-exif-panel";
import { PhotoPicture } from "@/components/photography/photo-picture";
import {
	frameNumber,
	photoSettings,
} from "@/components/photography/photo-settings";
import {
	LIGHTBOX_CONTAINER_MAX_HEIGHT_CLASS,
	LIGHTBOX_CONTAINER_MAX_WIDTH_CLASS,
	LIGHTBOX_IMAGE_MAX_HEIGHT_CLASS,
	LIGHTBOX_LAYER_Z_INDEX_CLASS,
} from "@/lib/layout-constants";
import { buildAvifSrcSet, type PhotoVariants } from "@/lib/photo-variants";
import { GRID_VARIANT_WIDTHS } from "@/lib/photography-constants";

export type LightboxPhoto = {
	id: string;
	src: string;
	alt: string;
	width: number;
	height: number;
	locationName: string;
	shotAtLabel: string;
	iso?: string | null;
	aperture?: string | null;
	shutterSpeed?: string | null;
	thumbUrl?: string | null;
	blurDataUrl?: string | null;
	variants?: PhotoVariants | null;
};

/**
 * Pinned to the narrowest rung at every DPR. Without the cap a 2x or 3x device
 * selects a wider one, which defeats the point: this layer exists to reuse the
 * bytes the grid already cached, not to start a fresh download.
 */
const PREVIEW_PICTURE_SOURCES = [
	{
		sizes: `${GRID_VARIANT_WIDTHS[0]}px`,
		maxWidth: GRID_VARIANT_WIDTHS[0],
	},
] as const;

/**
 * The frame is capped at both 95vh and 95vw, so landscape shots are
 * height-constrained. A bare `95vw` would make the browser pick a rung far
 * wider than the image is ever painted.
 *
 * Paired with `aspect-ratio` this also makes the box deterministic before any
 * bytes arrive: the derived height is `min(95vw * H/W, 95vh)`, so the 95vh cap
 * can never bind, and on narrow screens `max-w-full` clamps the width with the
 * ratio recomputing the height.
 */
function lightboxFrameWidth(photo: LightboxPhoto) {
	return `min(95vw, calc(95vh * ${photo.width} / ${photo.height}))`;
}

/**
 * Declares twice the painted width on purpose. Left honest, a 1x display picks
 * the rung matched to the frame and paints it 1:1, which reads soft on a large
 * monitor; doubling makes it reach for the next rung up instead. Doubling both
 * terms is equivalent to doubling the result, since `min` distributes over a
 * positive scalar. Where the ladder is already exhausted this is a no-op.
 */
function lightboxSizes(photo: LightboxPhoto) {
	return `min(190vw, calc(190vh * ${photo.width} / ${photo.height}))`;
}

/** The photo variant leaves room under the image for its caption. */
function photoFrameWidth(photo: LightboxPhoto) {
	return `min(var(--lb-max-w), calc(var(--lb-max-h) * ${photo.width} / ${photo.height}))`;
}

function LightboxImageFrame({
	photo,
	onClose,
	soft = false,
}: {
	photo: LightboxPhoto;
	onClose: () => void;
	/** The photography page's cream frame (see .ph-lb-frame). */
	soft?: boolean;
}) {
	const [imageReady, setImageReady] = useState(false);
	const previewSrc = photo.thumbUrl ?? null;
	const handleReady = useCallback(() => setImageReady(true), []);
	const fadeOut = imageReady ? "opacity-0" : "opacity-100";

	return (
		<button
			type="button"
			onClick={onClose}
			aria-label="Close image viewer"
			className={
				soft
					? "ph-lb-frame pointer-events-auto relative flex max-w-full cursor-zoom-out items-center justify-center overflow-hidden p-0"
					: `pointer-events-auto relative flex ${LIGHTBOX_IMAGE_MAX_HEIGHT_CLASS} max-w-full cursor-zoom-out items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black/40 p-0`
			}
			style={{
				aspectRatio: `${photo.width} / ${photo.height}`,
				width: soft ? photoFrameWidth(photo) : lightboxFrameWidth(photo),
			}}
		>
			{photo.blurDataUrl ? (
				<div
					aria-hidden
					className={`absolute inset-0 scale-105 bg-cover bg-center blur-sm transition-opacity duration-300 ${fadeOut}`}
					style={{ backgroundImage: `url("${photo.blurDataUrl}")` }}
				/>
			) : null}
			{previewSrc ? (
				/* Kept unscaled so it lines up with the full image and nothing shifts
				   when the two swap. */
				<PhotoPicture
					src={previewSrc}
					alt=""
					aria-hidden
					width={photo.width}
					height={photo.height}
					sizes={`${GRID_VARIANT_WIDTHS[0]}px`}
					sources={PREVIEW_PICTURE_SOURCES}
					variantRole="grid"
					variants={photo.variants ?? null}
					layout="fill"
					className={`object-contain blur-xs transition-opacity duration-300 ${fadeOut}`}
				/>
			) : null}
			<PhotoPicture
				src={photo.src}
				alt={photo.alt}
				width={photo.width}
				height={photo.height}
				sizes={lightboxSizes(photo)}
				variantRole="display"
				variants={photo.variants ?? null}
				priority
				layout="fill"
				onReady={handleReady}
				className={`object-contain transition-opacity duration-200 ${imageReady ? "opacity-100" : "opacity-0"}`}
			/>
			{!previewSrc && !photo.blurDataUrl && !imageReady ? (
				<div className="absolute inset-0 flex items-center justify-center bg-black/40">
					<div className="size-8 animate-spin rounded-full border-2 border-white/20 border-t-white/80" />
				</div>
			) : null}
		</button>
	);
}

type PhotoLightboxProps = {
	photos: LightboxPhoto[];
	activeIndex: number | null;
	onClose: () => void;
	onPrevious?: () => void;
	onNext?: () => void;
	showDetails?: boolean;
	useAspectRatioFrame?: boolean;
	/**
	 * "frost": a light frosted backdrop and soft rounded image (case studies).
	 * "photo": the photography page; cream frost, the caption under the image.
	 */
	variant?: "dark" | "frost" | "photo";
	/** Photo variant: the length of the whole roll, for the frame counter. */
	total?: number;
};

type LightboxControlButtonProps = {
	onClick: () => void;
	ariaLabel: string;
	className: string;
	icon: ReactNode;
	frost?: boolean;
};

function LightboxControlButton({
	onClick,
	ariaLabel,
	className,
	icon,
	frost = false,
}: LightboxControlButtonProps) {
	return (
		<button
			type="button"
			onClick={onClick}
			className={`pointer-events-auto absolute flex cursor-pointer items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 ${
				frost
					? "size-11 bg-surface text-ink shadow-float hover:scale-105 focus-visible:outline-ink"
					: "size-10 border border-white/10 bg-black/60 text-white/85 hover:bg-black/80 hover:text-white focus-visible:outline-white/70"
			} ${className}`}
			aria-label={ariaLabel}
		>
			{icon}
		</button>
	);
}

export function PhotoLightbox({
	photos,
	activeIndex,
	onClose,
	onPrevious,
	onNext,
	showDetails = true,
	useAspectRatioFrame = true,
	variant = "dark",
	total,
}: PhotoLightboxProps) {
	if (variant === "photo") {
		return (
			<PhotoRollLightbox
				photos={photos}
				activeIndex={activeIndex}
				onClose={onClose}
				onPrevious={onPrevious}
				onNext={onNext}
				total={total}
			/>
		);
	}
	return (
		<ClassicLightbox
			photos={photos}
			activeIndex={activeIndex}
			onClose={onClose}
			onPrevious={onPrevious}
			onNext={onNext}
			showDetails={showDetails}
			useAspectRatioFrame={useAspectRatioFrame}
			frost={variant === "frost"}
		/>
	);
}

/** Preloads the neighbours' display images so stepping through is instant. */
function NeighbourPreloads({
	photos,
	activeIndex,
	enabled,
}: {
	photos: LightboxPhoto[];
	activeIndex: number;
	enabled: boolean;
}) {
	const targets = useMemo(() => {
		const active = photos[activeIndex];
		if (!active || !enabled) return [];
		const next = photos[(activeIndex + 1) % photos.length];
		const previous = photos[(activeIndex - 1 + photos.length) % photos.length];
		return [next, previous].filter(
			(photo, index, list) =>
				photo.id !== active.id &&
				list.findIndex((item) => item.id === photo.id) === index,
		);
	}, [activeIndex, enabled, photos]);

	// `type` lets browsers without AVIF skip the hint instead of fetching
	// bytes they cannot decode.
	return targets.map((photo) => {
		const srcSet = buildAvifSrcSet(photo.variants ?? null, "display");
		return srcSet ? (
			<link
				key={photo.id}
				rel="preload"
				as="image"
				type="image/avif"
				imageSrcSet={srcSet}
				imageSizes={lightboxSizes(photo)}
			/>
		) : (
			<link key={photo.id} rel="preload" as="image" href={photo.src} />
		);
	});
}

/** Swipes shorter than this (px) are taps. */
const SWIPE_MIN = 48;

/**
 * The photography page's viewer: a cream frosted backdrop, the photo in a
 * soft rounded frame, and under it the frame number on the roll, the place,
 * the month and the settings. Arrow keys and swipes step through; focus
 * moves in on open and back to the tile on close.
 */
function PhotoRollLightbox({
	photos,
	activeIndex,
	onClose,
	onPrevious,
	onNext,
	total,
}: Omit<
	PhotoLightboxProps,
	"variant" | "showDetails" | "useAspectRatioFrame"
>) {
	const activePhoto = activeIndex === null ? null : photos[activeIndex];
	const canNavigate = Boolean(onPrevious && onNext && photos.length > 1);
	const closeRef = useRef<HTMLButtonElement>(null);
	const swipeRef = useRef<{ x: number; y: number } | null>(null);
	const isOpen = activePhoto !== null && activePhoto !== undefined;

	useEffect(() => {
		if (!isOpen) return;
		const returnTo =
			document.activeElement instanceof HTMLElement
				? document.activeElement
				: null;
		closeRef.current?.focus({ preventScroll: true });
		return () => returnTo?.focus({ preventScroll: true });
	}, [isOpen]);

	useEffect(() => {
		if (!isOpen) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") onClose();
			if (event.key === "ArrowLeft" && canNavigate) onPrevious?.();
			if (event.key === "ArrowRight" && canNavigate) onNext?.();
		};
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		document.addEventListener("keydown", onKeyDown);
		return () => {
			document.body.style.overflow = previousOverflow;
			document.removeEventListener("keydown", onKeyDown);
		};
	}, [isOpen, canNavigate, onClose, onNext, onPrevious]);

	if (!activePhoto || activeIndex === null || typeof document === "undefined") {
		return null;
	}

	const settings = photoSettings(activePhoto);
	const rollLength = Math.max(total ?? 0, photos.length);

	return createPortal(
		<div
			className={`ph-lb fixed inset-0 ${LIGHTBOX_LAYER_Z_INDEX_CLASS}`}
			role="dialog"
			aria-modal="true"
			aria-label={`${activePhoto.locationName}, ${activePhoto.shotAtLabel}`}
			onPointerDown={(event) => {
				if (event.pointerType === "mouse") return;
				swipeRef.current = { x: event.clientX, y: event.clientY };
			}}
			onPointerUp={(event) => {
				const start = swipeRef.current;
				swipeRef.current = null;
				if (!start || !canNavigate) return;
				const dx = event.clientX - start.x;
				const dy = event.clientY - start.y;
				if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < Math.abs(dy) * 1.4) {
					return;
				}
				if (dx < 0) onNext?.();
				else onPrevious?.();
			}}
		>
			<NeighbourPreloads
				photos={photos}
				activeIndex={activeIndex}
				enabled={canNavigate}
			/>
			<button
				type="button"
				tabIndex={-1}
				className="ph-lb-backdrop lightbox-backdrop-in"
				aria-label="Close photo"
				onClick={onClose}
			/>
			<div className="ph-lb-stage lightbox-magnify">
				<LightboxImageFrame
					key={activePhoto.id}
					photo={activePhoto}
					onClose={onClose}
					soft
				/>
				<div className="ph-lb-caption">
					<p className="ph-lb-count tabular" aria-live="polite">
						<span className="sr-only">Frame </span>
						{frameNumber(activeIndex)}
						<span className="ph-lb-count-total">
							<span className="sr-only"> of</span>
							<span aria-hidden> / </span>
							{frameNumber(rollLength - 1)}
						</span>
					</p>
					<div className="ph-lb-where">
						<p className="ph-lb-place font-display">
							{activePhoto.locationName}
						</p>
						<p className="ph-lb-date">{activePhoto.shotAtLabel}</p>
					</div>
					{settings.length > 0 ? (
						<ul className="ph-lb-settings tabular" aria-label="Settings">
							{settings.map((value) => (
								<li key={value}>{value}</li>
							))}
						</ul>
					) : null}
				</div>
			</div>
			{canNavigate ? (
				<>
					<button
						type="button"
						onClick={() => onPrevious?.()}
						className="ph-lb-btn ph-lb-prev"
						aria-label="Previous photo"
					>
						<ChevronLeft aria-hidden className="size-6" />
					</button>
					<button
						type="button"
						onClick={() => onNext?.()}
						className="ph-lb-btn ph-lb-next"
						aria-label="Next photo"
					>
						<ChevronRight aria-hidden className="size-6" />
					</button>
				</>
			) : null}
			<button
				ref={closeRef}
				type="button"
				onClick={onClose}
				className="ph-lb-btn ph-lb-close"
				aria-label="Close photo"
			>
				<X aria-hidden className="size-6" />
			</button>
		</div>,
		document.body,
	);
}

function ClassicLightbox({
	photos,
	activeIndex,
	onClose,
	onPrevious,
	onNext,
	showDetails = true,
	useAspectRatioFrame = true,
	frost,
}: Omit<PhotoLightboxProps, "variant" | "total"> & { frost: boolean }) {
	const activePhoto = activeIndex === null ? null : photos[activeIndex];
	const canNavigate = Boolean(onPrevious && onNext && photos.length > 1);

	useEffect(() => {
		if (activeIndex === null || !activePhoto) return;

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") onClose();
			if (event.key === "ArrowLeft" && canNavigate) onPrevious?.();
			if (event.key === "ArrowRight" && canNavigate) onNext?.();
		};

		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		document.addEventListener("keydown", onKeyDown);

		return () => {
			document.body.style.overflow = previousOverflow;
			document.removeEventListener("keydown", onKeyDown);
		};
	}, [activeIndex, activePhoto, canNavigate, onClose, onNext, onPrevious]);

	const preloadTargets = useMemo(() => {
		if (!activePhoto || activeIndex === null || !canNavigate) return [];
		const next = photos[(activeIndex + 1) % photos.length];
		const previous = photos[(activeIndex - 1 + photos.length) % photos.length];
		return [next, previous].filter(
			(photo, index, list) =>
				photo.id !== activePhoto.id &&
				list.findIndex((item) => item.id === photo.id) === index,
		);
	}, [activePhoto, activeIndex, canNavigate, photos]);

	if (!activePhoto || typeof document === "undefined") return null;

	const showCount = photos.length > 1;
	const showFooter = showCount || showDetails;

	return createPortal(
		<div
			className={`fixed inset-0 ${LIGHTBOX_LAYER_Z_INDEX_CLASS} flex items-center justify-center p-4 sm:p-8`}
			role="dialog"
			aria-modal="true"
			aria-label={`${activePhoto.locationName} full-size photo`}
		>
			{/* `type` lets browsers without AVIF skip the hint instead of fetching
			    bytes they cannot decode. */}
			{preloadTargets.map((photo) => {
				const srcSet = buildAvifSrcSet(photo.variants ?? null, "display");
				return srcSet ? (
					<link
						key={photo.id}
						rel="preload"
						as="image"
						type="image/avif"
						imageSrcSet={srcSet}
						imageSizes={lightboxSizes(photo)}
					/>
				) : (
					<link key={photo.id} rel="preload" as="image" href={photo.src} />
				);
			})}
			<button
				type="button"
				className={`lightbox-backdrop-in absolute inset-0 border-0 ${
					frost
						? "bg-[rgb(246_244_239/0.78)] backdrop-blur-xl"
						: "bg-black/78 backdrop-blur-md"
				}`}
				aria-label="Close image viewer"
				onClick={onClose}
			/>
			<div
				className={`lightbox-magnify pointer-events-none relative z-10 flex ${LIGHTBOX_CONTAINER_MAX_HEIGHT_CLASS} w-full ${LIGHTBOX_CONTAINER_MAX_WIDTH_CLASS} items-center justify-center`}
			>
				{useAspectRatioFrame ? (
					<LightboxImageFrame
						key={activePhoto.id}
						photo={activePhoto}
						onClose={onClose}
					/>
				) : (
					<button
						type="button"
						key={activePhoto.id}
						onClick={onClose}
						aria-label="Close image viewer"
						className="pointer-events-auto relative inline-flex max-w-full cursor-zoom-out border-0 bg-transparent p-0"
					>
						<PhotoPicture
							src={activePhoto.src}
							alt={activePhoto.alt}
							width={activePhoto.width}
							height={activePhoto.height}
							sizes={lightboxSizes(activePhoto)}
							variantRole="display"
							variants={activePhoto.variants ?? null}
							priority
							layout="intrinsic"
							className={`${LIGHTBOX_IMAGE_MAX_HEIGHT_CLASS} object-contain ${
								frost
									? "rounded-[28px] shadow-[0_40px_100px_-30px_rgb(20_20_20/0.35)]"
									: "rounded-xl border border-white/10"
							}`}
						/>
					</button>
				)}
				{canNavigate ? (
					<>
						<LightboxControlButton
							onClick={() => onPrevious?.()}
							className="left-2 top-1/2 -translate-y-1/2"
							ariaLabel="Previous image"
							frost={frost}
							icon={<ChevronLeft className="size-5" />}
						/>
						<LightboxControlButton
							onClick={() => onNext?.()}
							className="right-2 top-1/2 -translate-y-1/2"
							ariaLabel="Next image"
							frost={frost}
							icon={<ChevronRight className="size-5" />}
						/>
					</>
				) : null}
				<LightboxControlButton
					onClick={onClose}
					className="right-2 top-2"
					ariaLabel="Close image viewer"
					frost={frost}
					icon={<X className="size-5" />}
				/>
				{showFooter ? (
					<div
						className={`pointer-events-auto absolute bottom-2 flex max-w-[calc(100%-1rem)] flex-wrap items-center gap-2 px-3 py-2 ${
							frost
								? "rounded-full bg-surface shadow-float"
								: "rounded-xl border border-white/10 bg-black/60"
						}`}
					>
						{showCount ? (
							<p
								className={
									frost
										? "tabular text-[15px] text-ink"
										: "text-xs text-white/85"
								}
							>
								{(activeIndex ?? 0) + 1} / {photos.length}
							</p>
						) : null}
						{showDetails ? (
							<>
								<p className="text-xs text-white/75">
									{activePhoto.locationName} · {activePhoto.shotAtLabel}
								</p>
								<PhotoExifPanel
									iso={activePhoto.iso}
									aperture={activePhoto.aperture}
									shutterSpeed={activePhoto.shutterSpeed}
								/>
							</>
						) : null}
					</div>
				) : null}
			</div>
		</div>,
		document.body,
	);
}
