import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** The display face, as named in the cards' styles. */
export const OG_DISPLAY = "Bricolage Grotesque";
/** The running text face. */
export const OG_SANS = "Instrument Sans";

type OgFontWeight = 400 | 500 | 600 | 700 | 800;

type OgFont = {
	name: string;
	data: Buffer;
	weight: OgFontWeight;
	style: "normal";
};

/* WOFF, not WOFF2: satori can't read WOFF2. See fonts/OFL.txt. */
const FONT_FILES: readonly {
	name: string;
	file: string;
	weight: OgFontWeight;
}[] = [
	{
		name: OG_DISPLAY,
		file: "bricolage-grotesque-latin-700-normal.woff",
		weight: 700,
	},
	{
		name: OG_DISPLAY,
		file: "bricolage-grotesque-latin-800-normal.woff",
		weight: 800,
	},
	{
		name: OG_SANS,
		file: "instrument-sans-latin-500-normal.woff",
		weight: 500,
	},
	{
		name: OG_SANS,
		file: "instrument-sans-latin-600-normal.woff",
		weight: 600,
	},
];

let fontsPromise: Promise<OgFont[]> | null = null;

/** The share cards' fonts, read once per process. */
export function loadOgFonts(): Promise<OgFont[]> {
	fontsPromise ??= Promise.all(
		FONT_FILES.map(async ({ name, file, weight }) => ({
			name,
			data: await readFile(join(process.cwd(), "lib/og/fonts", file)),
			weight,
			style: "normal" as const,
		})),
	);
	return fontsPromise;
}
