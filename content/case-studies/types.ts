import type { ProjectGalleryImage } from "@/content/projects";

type CaseStudyMetaTags = {
	label: string;
	kind: "tags";
	tags: readonly string[];
};

type CaseStudyMetaText = {
	label: string;
	kind: "text";
	value: string;
};

type CaseStudyMetaRow = CaseStudyMetaTags | CaseStudyMetaText;

type CaseStudyConstraint = {
	label: string;
	value: string;
	consequence: string;
};

export type CaseStudyDecision = {
	n: number;
	num: string;
	title: string;
	call: string;
	why: string;
	tradeoff?: string;
	image?: {
		src: string;
		alt: string;
		orientation?: "portrait" | "landscape";
		width?: number;
		height?: number;
	};
};

type CaseStudyMetric = {
	value: string;
	label: string;
	/** A short label for the at-a-glance row under the stage. */
	short?: string;
};

type CaseStudyQuote = {
	text: string;
	attribution: string;
};

export type CaseStudyMedia = {
	src: string;
	alt: string;
	orientation?: "portrait" | "landscape";
	width?: number;
	height?: number;
};

type CaseStudyFeatureItem = {
	title: string;
	body: string;
	media?: CaseStudyMedia;
};

type CaseStudySectionBase = {
	/** Anchor id (rendered as sec-<id>) and scroll-spy target. */
	id: string;
	/** Section rail label. */
	label: string;
};

export type CaseStudyBriefSection = CaseStudySectionBase & {
	type: "brief";
	pull: string;
	/** An exact substring of `pull`, set in a pastel pill. */
	pullHighlight?: string;
	situation: string;
	ask: string;
};

export type CaseStudyConstraintsSection = CaseStudySectionBase & {
	type: "constraints";
	intro?: string;
	items: readonly CaseStudyConstraint[];
};

export type CaseStudyDecisionsSection = CaseStudySectionBase & {
	type: "decisions";
	items: readonly CaseStudyDecision[];
};

export type CaseStudySpotlightSection = CaseStudySectionBase & {
	type: "spotlight";
	heading: string;
	body: string;
	metric?: CaseStudyMetric;
	steps?: readonly string[];
	media?: CaseStudyMedia;
};

export type CaseStudyFeaturesSection = CaseStudySectionBase & {
	type: "features";
	intro?: string;
	display?: "rows" | "trio";
	items: readonly CaseStudyFeatureItem[];
};

export type CaseStudyMediaSection = CaseStudySectionBase & {
	type: "media";
	caption?: string;
	items: readonly ProjectGalleryImage[];
};

export type CaseStudyOutcomeSection = CaseStudySectionBase & {
	type: "outcome";
	metrics?: readonly CaseStudyMetric[];
	quote?: CaseStudyQuote;
	shipped: string;
};

/** A project's own typeface, loaded by next/font inside the identity section. */
export type CaseStudyBrandFont =
	| "inter"
	| "geist"
	| "geist-mono"
	| "figtree"
	| "instrument-serif";

/** One logo on its real ground. */
export type CaseStudyLogoTile = {
	/** A logo file shown as is, or (with `tint`) used as a mask in that colour. */
	src: string;
	alt: string;
	width: number;
	height: number;
	/** Paint the logo's shape in this colour instead of its own fills. */
	tint?: string;
	/** The tile's ground: any CSS background. */
	ground: string;
	/** Set beside the mark in the brand face, as the wordmark. */
	wordmark?: string;
	/** The colour the wordmark is set in. */
	ink?: string;
	/** The big tile: the mark at full size. */
	hero?: boolean;
	/** A few words on where this version lives. */
	note?: string;
	/** Light type for the note on dark grounds. */
	dark?: boolean;
};

export type CaseStudySwatch = {
	name: string;
	/** One hex, or a gradient's stops. */
	hex: string | readonly string[];
	/** The exact CSS the project paints a gradient with. */
	paint?: string;
	role: string;
	/** Light type on this swatch. */
	dark?: boolean;
};

export type CaseStudyTypeface = {
	font: CaseStudyBrandFont;
	name: string;
	role: string;
	sample: string;
	/** An exact substring of `sample`, set in the accent colour or `sampleFont`. */
	sampleAccent?: string;
	/** Sets the accent phrase in this face (italic), e.g. a serif word. */
	sampleAccentFont?: CaseStudyBrandFont;
	italic?: boolean;
	weights: readonly { weight: number; label: string }[];
};

/** A rule of the system, drawn as the real thing. */
export type CaseStudyRule = {
	label: string;
	shape: {
		kind: "pill" | "box" | "target";
		text?: string;
		radius?: number;
		background?: string;
		color?: string;
		border?: string;
		font?: CaseStudyBrandFont;
		weight?: number;
	};
};

export type CaseStudyIdentitySection = CaseStudySectionBase & {
	type: "identity";
	heading: string;
	body: string;
	logos: readonly CaseStudyLogoTile[];
	palette: readonly CaseStudySwatch[];
	faces: readonly CaseStudyTypeface[];
	rules?: readonly CaseStudyRule[];
	/** A light and dark pair of the same screen. */
	themes?: {
		light: CaseStudyImage;
		dark: CaseStudyImage;
		caption: string;
	};
};

type CaseStudyFlowStep = {
	image: CaseStudyImage;
	/** Two to five words. */
	caption: string;
	/** A phone screen (default) or a printed page. */
	frame?: "phone" | "page";
};

export type CaseStudyFlowSection = CaseStudySectionBase & {
	type: "flow";
	heading: string;
	body?: string;
	steps: readonly CaseStudyFlowStep[];
};

export type CaseStudyScrollSection = CaseStudySectionBase & {
	type: "scroll";
	heading: string;
	body?: string;
	/** Shown in the browser frame's address bar. */
	url: string;
	/** A full-page capture, top to bottom. */
	desktop: CaseStudyImage;
	/** The phone capture, in slices stacked top to bottom. */
	phone?: readonly CaseStudyImage[];
};

type CaseStudyDetailTile = {
	image: CaseStudyImage;
	/** One line. */
	caption: string;
	/** Columns of twelve, and rows, at wide sizes. */
	span?: 4 | 5 | 6 | 7 | 8 | 12;
	tall?: boolean;
	/** The tile's ground, when the crop needs its own. */
	ground?: string;
};

export type CaseStudyDetailsSection = CaseStudySectionBase & {
	type: "details";
	heading: string;
	body?: string;
	tiles: readonly CaseStudyDetailTile[];
};

type CaseStudyPhotoRow = {
	images: readonly CaseStudyImage[];
	/** Keep the row side by side on phones (a colour and B&W pair). */
	pair?: boolean;
};

export type CaseStudyPhotosSection = CaseStudySectionBase & {
	type: "photos";
	heading: string;
	body?: string;
	rows: readonly CaseStudyPhotoRow[];
};

type CaseStudyAnatomySpot = {
	/** Position on the image, in %. */
	x: number;
	y: number;
	title: string;
	note: string;
};

export type CaseStudyAnatomySection = CaseStudySectionBase & {
	type: "anatomy";
	heading: string;
	body?: string;
	image: CaseStudyImage;
	spots: readonly CaseStudyAnatomySpot[];
	/** A strip under the image, e.g. the page's last detail. */
	footer?: { image: CaseStudyImage; caption: string };
	/** The panel behind the image. */
	ground?: string;
};

export type CaseStudyStatesSection = CaseStudySectionBase & {
	type: "states";
	heading: string;
	body?: string;
	states: readonly { image: CaseStudyImage; caption: string }[];
	/** A live recreation of the recording ring. */
	ring?: { bars: number; caption: string };
};

export type CaseStudySection =
	| CaseStudyBriefSection
	| CaseStudyConstraintsSection
	| CaseStudyDecisionsSection
	| CaseStudySpotlightSection
	| CaseStudyFeaturesSection
	| CaseStudyMediaSection
	| CaseStudyOutcomeSection
	| CaseStudyIdentitySection
	| CaseStudyFlowSection
	| CaseStudyScrollSection
	| CaseStudyDetailsSection
	| CaseStudyPhotosSection
	| CaseStudyAnatomySection
	| CaseStudyStatesSection;

export type CaseStudyImage = {
	src: string;
	width: number;
	height: number;
	alt: string;
};

/** The work card on the home page, which opens into the case study's stage. */
export type CaseStudyCard = {
	/** Uppercase client line on the card and the stage. */
	client: string;
	/** Display title on the card and the stage. */
	title: string;
	media: "browser" | "phone";
	image: CaseStudyImage;
};

/** A sticker from the project's card set (components/work/work-flourishes). */
type CaseStudyStickerId =
	| "palette"
	| "price"
	| "note"
	| "shield"
	| "wave"
	| "mic"
	| "timer"
	| "dumbbell"
	| "flame";

type CaseStudyStagePieceBase = {
	id: string;
	/** CSS width, vw based, e.g. "clamp(140px, 13vw, 300px)". */
	width: string;
	/** Centre of the piece, in % of the stage. */
	x: number;
	y: number;
	/** Resting tilt, in degrees. */
	tilt: number;
	/** How far it leans away from the cursor (0 to 1). */
	depth: number;
	/** Shown under 768px too, at this spot and width. */
	mobile?: { x: number; y: number; width: string };
};

export type CaseStudyStagePiece =
	| (CaseStudyStagePieceBase & {
			kind: "browser" | "phone" | "print";
			image: CaseStudyImage;
	  })
	| (CaseStudyStagePieceBase & {
			kind: "sticker";
			sticker: CaseStudyStickerId;
	  });

export type CaseStudy = {
	slug: string;
	index: string;
	name: string;
	tagline: string;
	summary: string;
	/** Optional per-case-study brand accent (any CSS color). Overrides the site accent on this page. */
	accent?: string;
	/** Soft pastel of the accent: the home card's ground and the stage panel. */
	pastel: string;
	/** Optional public URL for the shipped site. Renders a "Visit live site" pill when set. */
	liveUrl?: string;
	card: CaseStudyCard;
	/** The opening stage: the floating collage around the title. */
	stage: { pieces: readonly CaseStudyStagePiece[] };
	/** Timeline and client as one quiet sentence under the at-a-glance row. */
	metaSentence: string;
	hero: {
		src: string;
		alt: string;
		caption: string;
	};
	meta: readonly CaseStudyMetaRow[];
	sections: readonly CaseStudySection[];
};
