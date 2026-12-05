import {
	Figtree,
	Geist,
	Geist_Mono,
	Instrument_Serif,
	Inter,
} from "next/font/google";
import type { CaseStudyBrandFont } from "@/content/case-studies/types";

/*
 * Each project's own faces, for its identity section only. Nothing preloads:
 * a face downloads only once a specimen on the page sets it.
 */
const inter = Inter({ subsets: ["latin"], display: "swap", preload: false });
const geist = Geist({ subsets: ["latin"], display: "swap", preload: false });
const geistMono = Geist_Mono({
	subsets: ["latin"],
	display: "swap",
	preload: false,
});
const figtree = Figtree({
	subsets: ["latin"],
	display: "swap",
	preload: false,
});
const instrumentSerif = Instrument_Serif({
	subsets: ["latin"],
	weight: "400",
	style: ["normal", "italic"],
	display: "swap",
	preload: false,
});

const FONTS: Record<CaseStudyBrandFont, string> = {
	inter: inter.className,
	geist: geist.className,
	"geist-mono": geistMono.className,
	figtree: figtree.className,
	"instrument-serif": instrumentSerif.className,
};

/** The class that sets a project face. */
export function brandFont(font: CaseStudyBrandFont | undefined) {
	return font ? FONTS[font] : "";
}
