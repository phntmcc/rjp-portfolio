import { aboutContent } from "@/content/about";

/** The route map's drawing box. Labels hang past the dots, so it pads wide. */
export const MAP_WIDTH = 600;
const PAD_X = 70;
const PAD_Y = 50;

type Point = { x: number; y: number };

const places = [aboutContent.trip.start, ...aboutContent.trip.stops];

/* Equirectangular, squeezed by the cosine of the middle latitude so the
   route keeps its real shape, then fitted to the box. */
const lats = places.map((p) => p.lat);
const lons = places.map((p) => p.lon);
const minLon = Math.min(...lons);
const maxLat = Math.max(...lats);
const squeeze = Math.cos(
	(((Math.max(...lats) + Math.min(...lats)) / 2) * Math.PI) / 180,
);
const spanX = (Math.max(...lons) - minLon) * squeeze;
const spanY = maxLat - Math.min(...lats);
const scale = (MAP_WIDTH - PAD_X * 2) / spanX;

export const MAP_HEIGHT = Math.round(spanY * scale + PAD_Y * 2);

/** Toronto first, then every stop, in map units. */
export const ROUTE_POINTS: readonly Point[] = places.map((p) => ({
	x: PAD_X + (p.lon - minLon) * squeeze * scale,
	y: PAD_Y + (maxLat - p.lat) * scale,
}));

export const ROUTE_PATH = ROUTE_POINTS.map(
	(p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`,
).join(" ");

const lengths = ROUTE_POINTS.slice(1).map((p, i) =>
	Math.hypot(p.x - ROUTE_POINTS[i].x, p.y - ROUTE_POINTS[i].y),
);
const total = lengths.reduce((sum, length) => sum + length, 0);

/** How far along the line each point sits, 0 to 1. */
export const ROUTE_FRACTIONS: readonly number[] = lengths.reduce<number[]>(
	(acc, length) => {
		acc.push(acc[acc.length - 1] + length / total);
		return acc;
	},
	[0],
);

/** The point a given way along the line, for the moving head. */
export function pointAt(fraction: number): Point {
	const f = Math.min(1, Math.max(0, fraction));
	let i = 1;
	while (i < ROUTE_FRACTIONS.length - 1 && ROUTE_FRACTIONS[i] < f) i += 1;
	const from = ROUTE_FRACTIONS[i - 1];
	const to = ROUTE_FRACTIONS[i];
	const t = to > from ? (f - from) / (to - from) : 0;
	const a = ROUTE_POINTS[i - 1];
	const b = ROUTE_POINTS[i];
	return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

/** Which side of its dot each label sits, so close pairs don't collide. */
export const LABEL_SIDES = [
	"l", // Toronto
	"r", // Fredonia
	"l", // Erie
	"r", // Seville
	"l", // Columbus
	"r", // Florence
	"l", // Brownsville
	"r", // Nashville
	"t", // Lakeland
	"br", // Brinkley
	"t", // Hope
	"br", // New Boston
	"l", // Austin
] as const;
