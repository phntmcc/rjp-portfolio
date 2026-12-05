"use client";

import {
	type CSSProperties,
	type RefObject,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import {
	type LightboxPhoto,
	PhotoLightbox,
} from "@/components/photography/photo-lightbox";
import {
	MASONRY_GAP,
	masonryLayout,
	PhotoTile,
} from "@/components/photography/photo-tile";
import { useStaggeredReveal } from "@/hooks/use-staggered-reveal";
import type { PhotographyLocation, PhotographyPhoto } from "@/lib/photography";
import {
	GRID_PRIORITY_COUNT,
	PHOTOGRAPHY_PAGE_SIZE,
} from "@/lib/photography-constants";

type PhotographyBoardProps = {
	initialPhotos: PhotographyPhoto[];
	initialHasMore: boolean;
	locations: PhotographyLocation[];
	activeLocation?: string;
};

/** Keeps the swap reading as a crossfade when the network responds instantly. */
const FILTER_FADE_MS = 180;

function buildLocationHref(slug?: string) {
	return slug ? `/photography?location=${slug}` : "/photography";
}

/** How far a tile leans toward the cursor, in degrees. */
const TILT = 3.2;
const TILT_QUERY =
	"(hover: hover) and (pointer: fine) and (min-width: 768px) and (prefers-reduced-motion: no-preference)";

type Lean = { el: HTMLElement; x: number; y: number; tx: number; ty: number };

/**
 * Leans whichever tile is under the cursor toward it (transform only, eased
 * each frame), and lets the last one settle back when the cursor moves on.
 */
function useTileTilt(gridRef: RefObject<HTMLDivElement | null>) {
	useEffect(() => {
		const grid = gridRef.current;
		if (!grid || !window.matchMedia(TILT_QUERY).matches) return;

		const leans = new Map<HTMLElement, Lean>();
		let frame = 0;

		const tick = () => {
			frame = 0;
			for (const lean of leans.values()) {
				lean.x += (lean.tx - lean.x) * 0.14;
				lean.y += (lean.ty - lean.y) * 0.14;
				const settled =
					Math.abs(lean.tx - lean.x) < 0.01 &&
					Math.abs(lean.ty - lean.y) < 0.01;
				if (settled && lean.tx === 0 && lean.ty === 0) {
					lean.el.style.transform = "";
					leans.delete(lean.el);
					continue;
				}
				lean.el.style.transform = `perspective(1400px) rotateX(${lean.y.toFixed(3)}deg) rotateY(${lean.x.toFixed(3)}deg)`;
			}
			if (leans.size > 0) frame = requestAnimationFrame(tick);
		};
		const kick = () => {
			if (!frame) frame = requestAnimationFrame(tick);
		};
		const release = (except?: HTMLElement) => {
			for (const lean of leans.values()) {
				if (lean.el === except) continue;
				lean.tx = 0;
				lean.ty = 0;
			}
		};

		const onMove = (event: PointerEvent) => {
			if (event.pointerType !== "mouse") return;
			const target = event.target as Element | null;
			const el = target?.closest<HTMLElement>(".ph-tile-tilt") ?? null;
			release(el ?? undefined);
			if (el) {
				const rect = el.getBoundingClientRect();
				const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
				const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
				const lean = leans.get(el) ?? { el, x: 0, y: 0, tx: 0, ty: 0 };
				lean.tx = nx * TILT;
				lean.ty = -ny * TILT;
				leans.set(el, lean);
			}
			kick();
		};
		const onLeave = () => {
			release();
			kick();
		};

		grid.addEventListener("pointermove", onMove);
		grid.addEventListener("pointerleave", onLeave);
		return () => {
			cancelAnimationFrame(frame);
			grid.removeEventListener("pointermove", onMove);
			grid.removeEventListener("pointerleave", onLeave);
			for (const lean of leans.values()) lean.el.style.transform = "";
		};
	}, [gridRef]);
}

export function PhotographyBoard({
	initialPhotos,
	initialHasMore,
	locations,
	activeLocation,
}: PhotographyBoardProps) {
	const [selectedLocation, setSelectedLocation] = useState(
		activeLocation ?? "",
	);
	const [activeIndex, setActiveIndex] = useState<number | null>(null);
	const [photos, setPhotos] = useState(initialPhotos);
	const [hasMore, setHasMore] = useState(initialHasMore);
	const [nextOffset, setNextOffset] = useState(initialPhotos.length);
	const [isAppending, setIsAppending] = useState(false);
	const [isSwapping, setIsSwapping] = useState(false);
	const [loadError, setLoadError] = useState<string | null>(null);
	// Bumped only once a replacing fetch lands, so the outgoing grid keeps its
	// keys (and stays mounted to fade) until the new photos are ready.
	const [gridGeneration, setGridGeneration] = useState(0);
	const requestVersionRef = useRef(0);
	const sentinelRef = useRef<HTMLDivElement | null>(null);
	const filterRowRef = useRef<HTMLFieldSetElement | null>(null);
	const pillRef = useRef<HTMLSpanElement | null>(null);
	const filterButtonsRef = useRef(new Map<string, HTMLButtonElement>());
	const gridRef = useRef<HTMLDivElement | null>(null);
	const registerReveal = useStaggeredReveal();
	const locationQueryParam = selectedLocation || undefined;
	const isBusy = isAppending || isSwapping;

	useTileTilt(gridRef);

	const measurePill = useCallback(() => {
		const pill = pillRef.current;
		const active = filterButtonsRef.current.get(selectedLocation);
		if (!pill || !active) return;

		pill.style.width = `${active.offsetWidth}px`;
		pill.style.transform = `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0)`;

		if (!pill.dataset.ready) {
			// Commit the first placement before the transition exists, otherwise it
			// animates in from the row origin.
			void pill.offsetWidth;
			pill.dataset.ready = "1";
		}
	}, [selectedLocation]);

	useEffect(() => {
		measurePill();

		const row = filterRowRef.current;
		if (!row) return;

		// Catches both viewport resizes and the row rewrapping onto another line.
		const observer = new ResizeObserver(() => measurePill());
		observer.observe(row);
		// Metric widths shift once the webfont swaps in.
		void document.fonts?.ready.then(() => measurePill());

		return () => observer.disconnect();
	}, [measurePill]);

	const fetchPhotosPage = useCallback(
		async ({
			locationSlug,
			offset,
			append,
		}: {
			locationSlug?: string;
			offset: number;
			append: boolean;
		}) => {
			const requestVersion = requestVersionRef.current;
			const params = new URLSearchParams({
				offset: String(offset),
				limit: String(PHOTOGRAPHY_PAGE_SIZE),
			});
			if (locationSlug) {
				params.set("location", locationSlug);
			}

			const response = await fetch(
				`/api/photography/photos?${params.toString()}`,
			);
			if (!response.ok) {
				throw new Error("Failed to load photos");
			}

			const payload = (await response.json()) as {
				photos: PhotographyPhoto[];
				hasMore: boolean;
				nextOffset: number;
			};

			if (requestVersion !== requestVersionRef.current) return;

			setPhotos((current) => {
				if (!append) return payload.photos;
				if (payload.photos.length === 0) return current;
				return [...current, ...payload.photos];
			});
			if (!append) {
				setGridGeneration((generation) => generation + 1);
			}
			setHasMore(payload.hasMore);
			setNextOffset(payload.nextOffset);
			setLoadError(null);
		},
		[],
	);

	const loadMorePhotos = useCallback(async () => {
		if (isBusy || !hasMore) return;
		setIsAppending(true);
		try {
			await fetchPhotosPage({
				locationSlug: locationQueryParam,
				offset: nextOffset,
				append: true,
			});
		} catch {
			setLoadError("Could not load more photos.");
		} finally {
			setIsAppending(false);
		}
	}, [fetchPhotosPage, hasMore, isBusy, locationQueryParam, nextOffset]);

	useEffect(() => {
		if (!hasMore || isBusy) return;
		const sentinel = sentinelRef.current;
		if (!sentinel) return;

		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					void loadMorePhotos();
				}
			},
			{ rootMargin: "600px 0px" },
		);

		observer.observe(sentinel);
		return () => observer.disconnect();
	}, [hasMore, isBusy, loadMorePhotos]);

	const safeActiveIndex =
		activeIndex !== null && activeIndex < photos.length ? activeIndex : null;

	const lightboxPhotos: LightboxPhoto[] = photos.map((photo) => ({
		id: photo.id,
		src: photo.displayUrl,
		alt: photo.title ?? `${photo.locationName} photo`,
		width: photo.width,
		height: photo.height,
		locationName: photo.locationName,
		shotAtLabel: photo.shotAtLabel,
		iso: photo.iso,
		aperture: photo.aperture,
		shutterSpeed: photo.shutterSpeed,
		thumbUrl: photo.thumbUrl,
		blurDataUrl: photo.blurDataUrl,
		variants: photo.variants,
	}));

	const close = useCallback(() => setActiveIndex(null), []);

	const open = useCallback((index: number) => setActiveIndex(index), []);

	const goPrevious = useCallback(() => {
		setActiveIndex((current) => {
			if (current === null) return current;
			return (current - 1 + photos.length) % photos.length;
		});
	}, [photos.length]);

	const goNext = useCallback(() => {
		setActiveIndex((current) => {
			if (current === null) return current;
			return (current + 1) % photos.length;
		});
	}, [photos.length]);

	const handleFilterSelect = useCallback(
		async (slug?: string) => {
			const next = slug ?? "";
			if (next === selectedLocation) return;

			// Discards any append still in flight for the previous location.
			requestVersionRef.current += 1;
			setSelectedLocation(next);
			setActiveIndex(null);
			window.history.replaceState({}, "", buildLocationHref(next || undefined));
			setIsSwapping(true);

			try {
				await Promise.all([
					fetchPhotosPage({
						locationSlug: next || undefined,
						offset: 0,
						append: false,
					}),
					new Promise((resolve) => setTimeout(resolve, FILTER_FADE_MS)),
				]);
			} catch {
				setPhotos([]);
				setHasMore(true);
				setNextOffset(0);
				setLoadError("Could not load photos for this location.");
			} finally {
				setIsSwapping(false);
			}
		},
		[fetchPhotosPage, selectedLocation],
	);

	const handleOpenPhoto = useCallback(
		(photoId: string) => {
			const index = photos.findIndex((photo) => photo.id === photoId);
			if (index < 0) return;
			open(index);
		},
		[open, photos],
	);

	const registerFilterButton = useCallback(
		(slug: string) => (node: HTMLButtonElement | null) => {
			if (node) {
				filterButtonsRef.current.set(slug, node);
				return;
			}
			filterButtonsRef.current.delete(slug);
		},
		[],
	);

	const skeletonKeys = ["skeleton-1", "skeleton-2", "skeleton-3", "skeleton-4"];

	const totalCount = locations.reduce((sum, item) => sum + item.count, 0);
	const filterOptions = [
		{ slug: "", name: "All", count: totalCount },
		...locations,
	];
	const rollLength =
		filterOptions.find((option) => option.slug === selectedLocation)?.count ??
		0;

	const layouts = useMemo(
		() => ({
			2: masonryLayout(photos, 2),
			3: masonryLayout(photos, 3),
			4: masonryLayout(photos, 4),
		}),
		[photos],
	);

	return (
		<section aria-label="Photos" className="ph-board">
			{filterOptions.length > 2 ? (
				<fieldset ref={filterRowRef} className="ph-filters">
					<legend className="sr-only">Filter by place</legend>
					<span
						ref={pillRef}
						aria-hidden
						className="photo-filter-pill ph-filter-pill"
					/>
					{filterOptions.map((option) => {
						const active = selectedLocation === option.slug;
						return (
							<button
								key={option.slug || "all"}
								ref={registerFilterButton(option.slug)}
								type="button"
								aria-pressed={active}
								onClick={() =>
									void handleFilterSelect(option.slug || undefined)
								}
								className="ph-filter"
							>
								{option.name}
								{option.count > 0 ? (
									<span className="ph-filter-count tabular">
										{option.count}
									</span>
								) : null}
							</button>
						);
					})}
				</fieldset>
			) : null}

			{photos.length === 0 && !isSwapping ? (
				<p className="ph-empty font-display">
					{loadError ? "The roll didn’t load." : "No photos here yet."}
				</p>
			) : null}

			<div className="ph-grid-wrap">
				<div
					ref={gridRef}
					aria-busy={isSwapping}
					data-swapping={isSwapping ? "" : undefined}
					className="ph-grid"
					style={
						{
							"--h2": layouts[2].height.toFixed(4),
							"--h3": layouts[3].height.toFixed(4),
							"--h4": layouts[4].height.toFixed(4),
							"--g2": MASONRY_GAP[2],
							"--g3": MASONRY_GAP[3],
							"--g4": MASONRY_GAP[4],
						} as CSSProperties
					}
				>
					{photos.map((photo, index) => (
						<PhotoTile
							key={`${gridGeneration}-${photo.id}`}
							photo={photo}
							index={index}
							slots={{
								2: layouts[2].slots[index],
								3: layouts[3].slots[index],
								4: layouts[4].slots[index],
							}}
							// The first rows carry the LCP, so they must not wait on
							// hydration behind an opacity gate.
							priority={index < GRID_PRIORITY_COUNT}
							deferred={index >= GRID_PRIORITY_COUNT}
							registerReveal={registerReveal}
							onOpen={handleOpenPhoto}
						/>
					))}
				</div>
			</div>
			{isAppending ? (
				<div aria-hidden className="ph-skeletons">
					{skeletonKeys.map((key) => (
						<div key={key} className="photo-skeleton ph-skeleton" />
					))}
				</div>
			) : null}
			<div ref={sentinelRef} aria-hidden className="h-4" />
			<p className="sr-only" role="status">
				{isAppending ? "Loading more photos" : ""}
			</p>
			{loadError && photos.length > 0 ? (
				<div className="ph-error">
					<p>{loadError}</p>
					<button
						type="button"
						onClick={() => void loadMorePhotos()}
						className="nav-item closing-btn"
					>
						Try again
					</button>
				</div>
			) : null}
			{!hasMore && !isBusy && photos.length > 0 ? (
				<p className="ph-end font-display">That&rsquo;s the whole roll.</p>
			) : null}
			<PhotoLightbox
				photos={lightboxPhotos}
				activeIndex={safeActiveIndex}
				onClose={close}
				onPrevious={goPrevious}
				onNext={goNext}
				variant="photo"
				total={Math.max(rollLength, photos.length)}
			/>
		</section>
	);
}
