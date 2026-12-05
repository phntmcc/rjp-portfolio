import { revalidatePath } from "next/cache";
import { type PhotoVariants, parsePhotoVariants } from "@/lib/photo-variants";
import {
	DEFAULT_PHOTO_HEIGHT,
	DEFAULT_PHOTO_WIDTH,
	PHOTOGRAPHY_MAX_PAGE_SIZE,
	PHOTOGRAPHY_PAGE_SIZE,
} from "@/lib/photography-constants";
import { createSupabasePublicServerClient } from "@/lib/supabase/server";

type PhotoRow = {
	id: string;
	title: string | null;
	description: string | null;
	location_name: string;
	location_slug: string;
	shot_at: string | null;
	iso: string | null;
	aperture: string | null;
	shutter_speed: string | null;
	thumb_url: string;
	display_url: string;
	width: number | null;
	height: number | null;
	blur_data_url: string | null;
	variants: unknown;
	created_at: string;
};

export type PhotographyPhoto = {
	id: string;
	title: string | null;
	description: string | null;
	locationName: string;
	locationSlug: string;
	shotAt: string | null;
	shotAtLabel: string;
	iso: string | null;
	aperture: string | null;
	shutterSpeed: string | null;
	thumbUrl: string;
	displayUrl: string;
	width: number;
	height: number;
	blurDataUrl: string | null;
	variants: PhotoVariants | null;
	createdAt: string;
};

export type PhotographyLocation = {
	slug: string;
	name: string;
	/** Photos shot there. */
	count: number;
};

export type PhotographyPhotoPage = {
	photos: PhotographyPhoto[];
	hasMore: boolean;
	nextOffset: number;
};

/**
 * Pages that bake recent photos into static HTML (the work grid's photo card).
 * They regenerate hourly, and right away after an admin upload.
 */
const STATIC_PHOTO_PAGES = ["/", "/projects"] as const;

export function revalidatePhotoPages() {
	for (const path of STATIC_PHOTO_PAGES) revalidatePath(path);
}

/**
 * The public client, or null when Supabase isn't configured (a CI build), so
 * static pages still prerender, just without photos.
 */
function getPublicClient() {
	try {
		return createSupabasePublicServerClient();
	} catch {
		return null;
	}
}

const shotDateFormatter = new Intl.DateTimeFormat("en-US", {
	month: "long",
	year: "numeric",
});

function formatShotAtLabel(value: string | null) {
	if (!value) return "Date unknown";
	const parsed = new Date(value);
	if (Number.isNaN(parsed.valueOf())) return "Date unknown";
	return shotDateFormatter.format(parsed);
}

function mapPhotoRow(row: PhotoRow): PhotographyPhoto {
	return {
		id: row.id,
		title: row.title,
		description: row.description,
		locationName: row.location_name,
		locationSlug: row.location_slug,
		shotAt: row.shot_at,
		shotAtLabel: formatShotAtLabel(row.shot_at),
		iso: row.iso,
		aperture: row.aperture,
		shutterSpeed: row.shutter_speed,
		thumbUrl: row.thumb_url,
		displayUrl: row.display_url,
		width: row.width ?? DEFAULT_PHOTO_WIDTH,
		height: row.height ?? DEFAULT_PHOTO_HEIGHT,
		blurDataUrl: row.blur_data_url,
		variants: parsePhotoVariants(row.variants),
		createdAt: row.created_at,
	};
}

type GetPhotographyPhotosPageOptions = {
	locationSlug?: string;
	offset?: number;
	limit?: number;
};

export async function getPhotographyPhotosPage({
	locationSlug,
	offset = 0,
	limit = PHOTOGRAPHY_PAGE_SIZE,
}: GetPhotographyPhotosPageOptions = {}): Promise<PhotographyPhotoPage> {
	const safeOffset = Math.max(0, Math.floor(offset));
	const safeLimit = Math.max(
		1,
		Math.min(PHOTOGRAPHY_MAX_PAGE_SIZE, Math.floor(limit)),
	);
	const supabase = getPublicClient();
	if (!supabase) {
		return { photos: [], hasMore: false, nextOffset: safeOffset };
	}
	let query = supabase
		.from("photos")
		.select(
			"id,title,description,location_name,location_slug,shot_at,iso,aperture,shutter_speed,thumb_url,display_url,width,height,blur_data_url,variants,created_at",
		)
		.order("shot_at", { ascending: false, nullsFirst: false })
		.order("created_at", { ascending: false })
		.order("id", { ascending: false })
		.range(safeOffset, safeOffset + safeLimit);

	if (locationSlug) {
		query = query.eq("location_slug", locationSlug);
	}

	const { data, error } = await query;
	if (error || !data) {
		return {
			photos: [],
			hasMore: false,
			nextOffset: safeOffset,
		};
	}

	const rows = data as PhotoRow[];
	const hasMore = rows.length > safeLimit;
	const photos = rows.slice(0, safeLimit).map(mapPhotoRow);

	return {
		photos,
		hasMore,
		nextOffset: safeOffset + photos.length,
	};
}

export async function getPhotographyLocations() {
	const supabase = getPublicClient();
	if (!supabase) return [] as PhotographyLocation[];
	const { data, error } = await supabase
		.from("photos")
		.select("location_name,location_slug")
		.order("location_name", { ascending: true });

	if (error || !data) {
		return [] as PhotographyLocation[];
	}

	const deduped = new Map<string, PhotographyLocation>();
	for (const item of data) {
		if (!item.location_slug || !item.location_name) continue;
		const existing = deduped.get(item.location_slug);
		if (existing) {
			existing.count += 1;
		} else {
			deduped.set(item.location_slug, {
				slug: item.location_slug,
				name: item.location_name,
				count: 1,
			});
		}
	}

	return [...deduped.values()];
}
