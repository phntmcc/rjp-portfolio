import type { CaseStudy, CaseStudyImage } from "@/content/case-studies/types";

const SG = "/images/projects/scopeguard";

const screen = (name: string, alt: string): CaseStudyImage => ({
	src: `${SG}/${name}.webp`,
	width: 1170,
	height: 2532,
	alt,
});

const crop = (
	name: string,
	width: number,
	height: number,
	alt: string,
): CaseStudyImage => ({ src: `${SG}/${name}.webp`, width, height, alt });

export const scopeguardCaseStudy = {
	slug: "scopeguard",
	index: "02",
	name: "ScopeGuard",
	tagline: "Scope changes, documented before they become disputes.",
	summary:
		"A field-first app that turns a contractor's spoken note into a scope of work in under a second, then a PDF ready to sign.",
	accent: "#0052ff",
	pastel: "#d3e0ff",
	card: {
		client: "Self initiated",
		title: "ScopeGuard",
		media: "phone",
		image: {
			src: `${SG}/scopeguard-card.webp`,
			width: 720,
			height: 1567,
			alt: "ScopeGuard's documents screen on a phone",
		},
	},
	stage: {
		pieces: [
			{
				id: "recording",
				kind: "phone",
				image: screen("sg-08-recording-v2", "ScopeGuard recording a change"),
				width: "clamp(96px, 9vw, 220px)",
				x: 10,
				y: 35,
				tilt: -8,
				depth: 0.8,
			},
			{
				id: "dark",
				kind: "phone",
				image: screen(
					"sg-41-dark-record-idle",
					"ScopeGuard's record screen in the dark theme",
				),
				width: "clamp(96px, 9vw, 220px)",
				x: 90,
				y: 31,
				tilt: 7,
				depth: 0.6,
			},
			{
				id: "document",
				kind: "print",
				image: crop(
					"sg-20-pdf-change-order-page-1",
					2170,
					2811,
					"A ScopeGuard change order PDF",
				),
				width: "clamp(110px, 10vw, 250px)",
				x: 8,
				y: 75,
				tilt: 6,
				depth: 0.5,
			},
			{
				id: "documents",
				kind: "browser",
				image: crop(
					"sg-desktop-documents",
					2880,
					1800,
					"ScopeGuard's documents list on desktop",
				),
				width: "clamp(130px, 13vw, 320px)",
				x: 92,
				y: 76,
				tilt: -5,
				depth: 0.9,
			},
			{
				id: "shield",
				kind: "sticker",
				sticker: "shield",
				width: "auto",
				x: 77,
				y: 12,
				tilt: 12,
				depth: 0.8,
				mobile: { x: 88, y: 15, width: "auto" },
			},
			{
				id: "mic",
				kind: "sticker",
				sticker: "mic",
				width: "auto",
				x: 20,
				y: 12,
				tilt: -10,
				depth: 1,
				mobile: { x: 11, y: 15, width: "auto" },
			},
		],
	},
	metaSentence: "Self initiated in 2026, now a working prototype in polish.",
	hero: {
		src: `${SG}/scopeguard-cover.webp`,
		alt: "ScopeGuard capture, contract and document screens on phones",
		caption: "Working prototype",
	},
	meta: [
		{
			label: "Role",
			kind: "tags",
			tags: ["Product Design", "UX/UI", "Brand Identity", "Prototyping"],
		},
		{
			label: "Timeline",
			kind: "text",
			value: "2026 · working prototype, in polish",
		},
		{
			label: "Client",
			kind: "text",
			value: "Self initiated",
		},
	],
	sections: [
		{
			id: "brief",
			label: "The problem",
			type: "brief",
			pull: "Contractors don't lose change order money because they can't write documents. They lose it because nobody writes documents on a roof.",
			pullHighlight: "on a roof",
			situation:
				"Changes get agreed out loud and never written down. The contractor eats the difference.",
			ask: "Capture a change in seconds, hands full, and hand the client something to sign.",
		},
		{
			id: "loop",
			label: "The loop",
			type: "flow",
			heading: "You talk. It writes the scope.",
			body: "Talk through the change for thirty seconds. It fills in every field it can, from the customer to the costs, in under a second, then exports a PDF ready to sign.",
			steps: [
				{
					image: screen("sg-02-sign-up", "Create your account"),
					caption: "Sign up",
				},
				{
					image: screen(
						"sg-06-org-setup",
						"Business setup: name, phone, email, logo and taxes",
					),
					caption: "Your business, once",
				},
				{
					image: screen(
						"sg-07-record-idle",
						"The home screen: one blue record button",
					),
					caption: "One tap to record",
				},
				{
					image: screen(
						"sg-08-recording-v2",
						"Recording, with the ring of bars around the stop button",
					),
					caption: "Talk through the change",
				},
				{
					image: screen(
						"sg-10-transcript-ready",
						"The transcription, written out under the button",
					),
					caption: "Every word, written out",
				},
				{
					image: screen(
						"sg-flow-review",
						"Extracted details: the scope, the cost breakdown and payment terms",
					),
					caption: "Review the scope",
				},
				{
					image: screen(
						"sg-flow-edit",
						"The same card in edit mode, every field an input",
					),
					caption: "Fix it in place",
				},
				{
					image: crop(
						"sg-20-pdf-change-order-page-1",
						2170,
						2811,
						"The client PDF for a basement bathroom change order",
					),
					caption: "A PDF, ready to sign",
					frame: "page",
				},
				{
					image: screen(
						"sg-22-documents",
						"Documents, each with a Draft or Finalized chip",
					),
					caption: "Draft or finalized",
				},
			],
		},
		{
			id: "capture",
			label: "Capture",
			type: "states",
			heading: "One button, three states.",
			body: "Mic, stop, spinner. A one-line status narrates each step.",
			ring: {
				bars: 32,
				caption: "In the app, 32 bars follow your voice. Here, your cursor.",
			},
			states: [
				{
					image: crop(
						"sg-crop-mic-idle",
						705,
						705,
						"The blue mic button at rest",
					),
					caption: "Tap to record",
				},
				{
					image: crop(
						"sg-crop-record-frame-2-v2",
						1068,
						1068,
						"The stop button inside a ring of blue bars",
					),
					caption: "Recording…",
				},
				{
					image: crop(
						"sg-crop-mic-processing",
						1068,
						1068,
						"A spinner on a darker blue button",
					),
					caption: "Transcribing…",
				},
			],
		},
		{
			id: "review",
			label: "Review",
			type: "details",
			heading: "One card, edited in place.",
			body: "Label and value, money apart from terms, a green total. Edit turns the card into inputs.",
			tiles: [
				{
					image: crop(
						"sg-crop-transcription-card",
						1158,
						1092,
						"The transcription card with the contractor's words",
					),
					caption: "The full transcript",
					span: 5,
					tall: true,
				},
				{
					image: crop(
						"sg-crop-cost-breakdown",
						1056,
						624,
						"The cost breakdown with a green total",
					),
					caption: "The total, in green",
					span: 7,
				},
				{
					image: crop(
						"sg-crop-payment-terms",
						1056,
						768,
						"Payment terms on a yellow card",
					),
					caption: "Terms on a yellow card",
					span: 7,
				},
				{
					image: crop(
						"sg-crop-doc-row-draft-chip",
						1092,
						435,
						"A document row with an amber Draft chip",
					),
					caption: "Draft is amber",
					span: 7,
				},
				{
					image: crop(
						"sg-crop-cost-editing",
						1056,
						1323,
						"The cost breakdown in edit mode",
					),
					caption: "Totals redo themselves",
					span: 5,
					tall: true,
				},
				{
					image: crop(
						"sg-crop-doc-row-finalized-chip",
						1092,
						435,
						"A document row with an emerald Finalized chip",
					),
					caption: "Finalized is emerald",
					span: 7,
				},
				{
					image: crop(
						"sg-crop-error-message",
						1158,
						630,
						"A plain-language error with an example of what to say",
					),
					caption: "A plain-language guardrail",
					span: 6,
				},
				{
					image: crop(
						"sg-crop-mode-toggle",
						1170,
						222,
						"The Voice and Text toggle",
					),
					caption: "Voice, or type instead",
					span: 6,
				},
			],
		},
		{
			id: "document",
			label: "The document",
			type: "anatomy",
			heading: "Quieter than the app.",
			body: "Neutral ink on letter size, under the contractor's own name.",
			image: crop(
				"sg-20-pdf-change-order-page-1",
				2170,
				2811,
				"A ScopeGuard change order PDF for a basement bathroom",
			),
			spots: [
				{
					x: 96.4,
					y: 14.5,
					title: "Total due",
					note: "Inverted, so the amount reads first.",
				},
				{
					x: 92.3,
					y: 3.6,
					title: "The meta card",
					note: "Reference and dates, stacked.",
				},
				{
					x: 3.2,
					y: 13,
					title: "The contractor",
					note: "Their name, phone and email.",
				},
				{
					x: 3.2,
					y: 27,
					title: "Who and where",
					note: "Customer and job site, side by side.",
				},
				{
					x: 3.2,
					y: 59,
					title: "The costs",
					note: "Every line, the tax, then the total.",
				},
				{
					x: 3.2,
					y: 80,
					title: "Payment terms",
					note: "Deposit, schedule and how to pay.",
				},
			],
			footer: {
				image: crop(
					"sg-crop-pdf-signature",
					1996,
					281,
					"Signature and date fields",
				),
				caption: "Fillable signature and date",
			},
		},
		{
			id: "system",
			label: "The system",
			type: "identity",
			heading: "Blue only where it counts.",
			body: "One blue for the mic and primary actions. Two status colours. Geist everywhere.",
			logos: [
				{
					src: `${SG}/sg-logo-icon.svg`,
					alt: "The ScopeGuard shield in white on Signal Blue",
					width: 119,
					height: 136,
					tint: "#ffffff",
					ground: "#0052ff",
					hero: true,
				},
				{
					src: `${SG}/sg-logo-full.svg`,
					alt: "The ScopeGuard logo on white",
					width: 792,
					height: 136,
					ground: "#ffffff",
					note: "On light",
				},
				{
					src: `${SG}/sg-logo-full-dark.svg`,
					alt: "The ScopeGuard logo on near-black",
					width: 792,
					height: 136,
					ground: "#09090b",
					note: "On dark",
					dark: true,
				},
				{
					src: `${SG}/sg-logo-icon.svg`,
					alt: "The ScopeGuard shield in Signal Blue",
					width: 119,
					height: 136,
					ground: "#f4f4f5",
					note: "The mark alone",
				},
			],
			palette: [
				{
					name: "Signal Blue",
					hex: "#0052FF",
					role: "The mic, primary buttons and the active tab",
					dark: true,
				},
				{
					name: "Brand Dark",
					hex: "#0047CC",
					role: "The mic while it works",
					dark: true,
				},
				{
					name: "Ink",
					hex: "#09090B",
					role: "Type, and the dark theme's ground",
					dark: true,
				},
				{
					name: "Muted",
					hex: "#F4F4F5",
					role: "Quiet surfaces",
				},
				{
					name: "Muted Ink",
					hex: "#71717A",
					role: "Labels and second lines",
					dark: true,
				},
			],
			faces: [
				{
					font: "geist",
					name: "Geist",
					role: "Every word in the app.",
					sample: "Let's generate your scope",
					weights: [
						{ weight: 600, label: "Headings and chips" },
						{ weight: 500, label: "Buttons" },
						{ weight: 400, label: "Body and labels" },
					],
				},
				{
					font: "geist-mono",
					name: "Geist Mono",
					role: "The reference on every document.",
					sample: "SG-261204-7K2Q",
					weights: [{ weight: 400, label: "The reference chip" }],
				},
			],
			rules: [
				{
					label: "8px for cards and buttons",
					shape: {
						kind: "box",
						text: "Download PDF",
						radius: 8,
						background: "#0052ff",
						color: "#ffffff",
						font: "geist",
						weight: 500,
					},
				},
				{
					label: "Round for the mic, chips and avatar",
					shape: {
						kind: "pill",
						text: "RP",
						background: "#f4f4f5",
						color: "#09090b",
						font: "geist",
						weight: 600,
					},
				},
				{
					label: "44px, the smallest tap target",
					shape: {
						kind: "target",
						text: "44",
						font: "geist",
						weight: 500,
					},
				},
			],
			themes: {
				light: screen("sg-07-record-idle", "The record screen, light"),
				dark: screen("sg-41-dark-record-idle", "The record screen, dark"),
				caption: "A full dark theme. The blue carries over.",
			},
		},
		{
			id: "decisions",
			label: "Decisions",
			type: "decisions",
			items: [
				{
					n: 1,
					num: "1",
					title: "Voice is the product, not a feature.",
					call: "Home is one big record button.",
					why: "Detail is gone once the crew moves on. Talking takes seconds.",
					tradeoff: "Typing still works, one toggle away.",
					image: {
						src: `${SG}/sg-desktop-record-idle.webp`,
						alt: "ScopeGuard's record screen on desktop: one blue button",
						width: 2880,
						height: 1800,
					},
				},
				{
					n: 2,
					num: "2",
					title: "Capture on site, finish later.",
					call: "Capture is quick and rough. Review waits for a quiet moment.",
					why: "A scope stays a draft until it's checked. The PDF finalizes it.",
					tradeoff: "Its amber chip keeps it in sight.",
					image: {
						src: `${SG}/sg-desktop-documents.webp`,
						alt: "The documents list on desktop with Draft and Finalized chips",
						width: 2880,
						height: 1800,
					},
				},
				{
					n: 3,
					num: "3",
					title: "Plain words, not polish.",
					call: "Scopes read like real change orders.",
					why: "Clients sign what sounds like their contractor.",
					tradeoff: "Less impressive in a demo.",
					image: {
						src: `${SG}/sg-20b-pdf-kitchen-faucet-page-1.webp`,
						alt: "A ScopeGuard PDF for a kitchen faucet replacement",
						width: 2170,
						height: 2811,
						orientation: "portrait",
					},
				},
			],
		},
		{
			id: "outcome",
			label: "Outcome",
			type: "outcome",
			metrics: [
				{
					value: "1 tap",
					label: "From opening the app to recording a change",
					short: "To record",
				},
				{
					value: "750ms",
					label: "From your spoken note to a filled-in scope",
					short: "To a scope",
				},
				{
					value: "PDF",
					label: "Letter size, with fillable signature and date fields",
					short: "Ready to sign",
				},
			],
			quote: {
				text: "This is exactly what my business needs. One contract this generates would cover the monthly price.",
				attribution: "Local general contractor, early feedback",
			},
			shipped: "Working prototype · self initiated · 2026",
		},
	],
} as const satisfies CaseStudy;
