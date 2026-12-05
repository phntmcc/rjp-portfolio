import type { CaseStudy } from "@/content/case-studies/types";

const BR = "/images/projects/byrobbie";

/** byrobbie's four card gradients, exactly as the site paints them. */
const PAINT = {
	honey:
		"radial-gradient(90% 70% at 100% 0%, #ff8f3a 0%, transparent 62%), radial-gradient(80% 70% at 0% 100%, #ffe577 0%, transparent 70%), linear-gradient(160deg, #ffe577 0%, #ffbf3d 55%, #ff8f3a 100%)",
	peach:
		"radial-gradient(80% 70% at 0% 0%, #ffc08f 0%, transparent 65%), radial-gradient(90% 80% at 100% 100%, #e8475b 0%, transparent 70%), linear-gradient(150deg, #ffc08f 0%, #ff7a59 50%, #e8475b 100%)",
	rose: "radial-gradient(90% 70% at 100% 0%, #ffb0d9 0%, transparent 60%), radial-gradient(80% 80% at 0% 100%, #b64de0 0%, transparent 70%), linear-gradient(150deg, #ffb0d9 0%, #f06bb5 55%, #b64de0 100%)",
	lagoon:
		"radial-gradient(80% 70% at 0% 0%, #8cf0dc 0%, transparent 60%), radial-gradient(90% 80% at 100% 100%, #2585d9 0%, transparent 70%), linear-gradient(150deg, #8cf0dc 0%, #35c3c9 50%, #2585d9 100%)",
} as const;

const MARK = `${BR}/br-rp-mark.svg`;

export const byrobbieCaseStudy = {
	slug: "byrobbie",
	index: "01",
	name: "byrobbie",
	tagline: "A web design studio that builds your site before you pay.",
	summary:
		"My own studio for contractors and local businesses in Durham Region. I designed the brand, the offer and the website, plus live demo sites for five real local businesses.",
	accent: "#ff7a59",
	pastel: "#ffd6c6",
	liveUrl: "https://byrobbie.com",
	card: {
		client: "My own studio",
		title: "byrobbie",
		media: "browser",
		image: {
			src: `${BR}/byrobbie-card.webp`,
			width: 1600,
			height: 1044,
			alt: "The byrobbie home page",
		},
	},
	stage: {
		pieces: [
			{
				id: "westhill",
				kind: "browser",
				image: {
					src: `${BR}/byrobbie-window-westhill.webp`,
					width: 1400,
					height: 913,
					alt: "West-Hill Landscaping demo site",
				},
				width: "clamp(150px, 15vw, 380px)",
				x: 11,
				y: 33,
				tilt: -6,
				depth: 0.8,
			},
			{
				id: "dcd",
				kind: "browser",
				image: {
					src: `${BR}/byrobbie-window-dcd.webp`,
					width: 1400,
					height: 913,
					alt: "DCD Landscaping demo site",
				},
				width: "clamp(150px, 15vw, 380px)",
				x: 89,
				y: 34,
				tilt: 5,
				depth: 0.6,
			},
			{
				id: "brand",
				kind: "print",
				image: {
					src: `${BR}/byrobbie-brand.webp`,
					width: 2400,
					height: 1714,
					alt: "byrobbie brand sheet",
				},
				width: "clamp(120px, 12vw, 300px)",
				x: 8,
				y: 71,
				tilt: 8,
				depth: 0.5,
			},
			{
				id: "mobile",
				kind: "print",
				image: {
					src: `${BR}/byrobbie-mobile.webp`,
					width: 1600,
					height: 2000,
					alt: "byrobbie.com on three phones",
				},
				width: "clamp(110px, 10vw, 250px)",
				x: 92,
				y: 66,
				tilt: -7,
				depth: 0.9,
			},
			{
				id: "palette",
				kind: "sticker",
				sticker: "palette",
				width: "auto",
				x: 20,
				y: 16,
				tilt: -12,
				depth: 1,
				mobile: { x: 11, y: 15, width: "auto" },
			},
			{
				id: "note",
				kind: "sticker",
				sticker: "note",
				width: "auto",
				x: 78,
				y: 17,
				tilt: 7,
				depth: 0.7,
				mobile: { x: 88, y: 15, width: "auto" },
			},
		],
	},
	metaSentence:
		"My own studio in Oshawa, Ontario, live and taking clients in 2026.",
	hero: {
		src: `${BR}/byrobbie-cover.webp`,
		alt: "Three byrobbie demo sites floating in browser windows on a warm cream background",
		caption: "byrobbie.com · live",
	},
	meta: [
		{
			label: "Role",
			kind: "tags",
			tags: ["Brand Identity", "UX/UI", "Web Design", "Product Strategy"],
		},
		{
			label: "Timeline",
			kind: "text",
			value: "2026 · live and taking clients",
		},
		{
			label: "Client",
			kind: "text",
			value: "My own studio · Oshawa, ON",
		},
	],
	sections: [
		{
			id: "problem",
			label: "The problem",
			type: "brief",
			pull: "Contractors don't buy a website from a pitch. They buy it when they see their own business done right.",
			pullHighlight: "their own business done right",
			situation:
				"Most trades here run on word of mouth and a site nobody has touched in years. Agencies want a call, a deposit and a questionnaire before they show a single pixel.",
			ask: "Design a studio a busy tradesperson can say yes to without a meeting: the brand, the offer and the site that sells it.",
		},
		{
			id: "brand",
			label: "The brand",
			type: "identity",
			heading: "Built from one letter pair.",
			body: "An RP mark, a wordmark set tight enough to carry its stroke, and four warm gradients on a cream ground. Colour lives on cards. The ink stays black.",
			logos: [
				{
					src: MARK,
					alt: "The RP mark in white on the peach gradient",
					width: 240,
					height: 240,
					tint: "#ffffff",
					ground: PAINT.peach,
					hero: true,
				},
				{
					src: MARK,
					alt: "The byrobbie wordmark on cream",
					width: 240,
					height: 240,
					tint: "#0b0b0b",
					ground: "#f7efe3",
					wordmark: "byrobbie",
					ink: "#0b0b0b",
					note: "On cream",
				},
				{
					src: MARK,
					alt: "The byrobbie wordmark on black",
					width: 240,
					height: 240,
					tint: "#ffffff",
					ground: "#000000",
					wordmark: "byrobbie",
					ink: "#ffffff",
					note: "On black",
					dark: true,
				},
				{
					src: MARK,
					alt: "The RP mark in ink on the honey gradient",
					width: 240,
					height: 240,
					tint: "#0b0b0b",
					ground: PAINT.honey,
					note: "Ink on honey",
				},
				{
					src: MARK,
					alt: "The RP mark in white on the lagoon gradient",
					width: 240,
					height: 240,
					tint: "#ffffff",
					ground: PAINT.lagoon,
					note: "White on lagoon",
					dark: true,
				},
			],
			palette: [
				{
					name: "Honey",
					hex: ["#FFE577", "#FFBF3D", "#FF8F3A"],
					paint: PAINT.honey,
					role: "Cards and stickers, with ink type",
				},
				{
					name: "Peach",
					hex: ["#FFC08F", "#FF7A59", "#E8475B"],
					paint: PAINT.peach,
					role: "Cards and stickers, with white type",
					dark: true,
				},
				{
					name: "Rose",
					hex: ["#FFB0D9", "#F06BB5", "#B64DE0"],
					paint: PAINT.rose,
					role: "Cards and stickers, with white type",
					dark: true,
				},
				{
					name: "Lagoon",
					hex: ["#8CF0DC", "#35C3C9", "#2585D9"],
					paint: PAINT.lagoon,
					role: "Cards and stickers, with white type",
					dark: true,
				},
				{
					name: "Cream",
					hex: "#F7EFE3",
					role: "The ground",
				},
				{
					name: "Ink",
					hex: "#0B0B0B",
					role: "Every word",
					dark: true,
				},
			],
			faces: [
				{
					font: "figtree",
					name: "Figtree",
					role: "Headlines, body and the wordmark.",
					sample: "Websites, built first.",
					sampleAccent: "first.",
					sampleAccentFont: "instrument-serif",
					weights: [
						{ weight: 800, label: "The wordmark, tracked tight" },
						{ weight: 500, label: "Headlines" },
						{ weight: 400, label: "Body" },
					],
				},
				{
					font: "instrument-serif",
					name: "Instrument Serif",
					role: "One italic word per headline.",
					sample: "You see it before you pay a cent.",
					italic: true,
					weights: [{ weight: 400, label: "Italic only" }],
				},
			],
			rules: [
				{
					label: "Cards, 20px",
					shape: {
						kind: "box",
						radius: 20,
						background: PAINT.honey,
					},
				},
				{
					label: "Boxes, 12px",
					shape: {
						kind: "box",
						radius: 12,
						background: "#ffffff",
						border: "1px solid #e8dcc9",
					},
				},
				{
					label: "Buttons, 8px",
					shape: {
						kind: "box",
						text: "Get your free demo",
						radius: 8,
						background: "#000000",
						color: "#ffffff",
						font: "figtree",
						weight: 500,
					},
				},
				{
					label: "Pills, round",
					shape: {
						kind: "pill",
						text: "Built first, free",
						background: "#000000",
						color: "#ffffff",
						font: "figtree",
						weight: 500,
					},
				},
			],
		},
		{
			id: "offer",
			label: "The offer",
			type: "spotlight",
			heading: "The offer is the UX. Built first, paid for later.",
			metric: {
				value: "3 fields",
				label: "Between a business owner and their free demo",
			},
			steps: ["Send your name", "I design it", "You love it", "Live in a week"],
			body: "I flipped the order agencies sell in. Send your business name, current site and email, and I send back a link to your new site. You pay only once you've seen it and want it.",
			media: {
				src: `${BR}/byrobbie-form.webp`,
				alt: "byrobbie's closing form previewing a demo site address as the business name is typed",
				width: 2400,
				height: 1500,
			},
		},
		{
			id: "details",
			label: "Details",
			type: "details",
			heading: "Warm, down to the small parts.",
			body: "The page should feel like a person made it. These are the pieces that do the most.",
			tiles: [
				{
					image: {
						src: `${BR}/br-detail-windows.webp`,
						width: 1050,
						height: 1240,
						alt: "Three demo sites in floating browser windows with stickers and a price pill",
					},
					caption: "Real demos float on the first screen",
					span: 5,
					tall: true,
				},
				{
					image: {
						src: `${BR}/br-detail-notes.webp`,
						width: 2316,
						height: 780,
						alt: "Four promises on taped sticky notes in yellow, mint, peach and pink",
					},
					caption: "Promises on taped sticky notes",
					span: 7,
				},
				{
					image: {
						src: `${BR}/br-detail-form.webp`,
						width: 888,
						height: 500,
						alt: "A demo preview showing oakwoodpainting.byrobbie.com as the name is typed",
					},
					caption: "Your name becomes the address as you type",
					span: 7,
				},
				{
					image: {
						src: `${BR}/br-detail-prices.webp`,
						width: 2316,
						height: 1594,
						alt: "Two price cards under a First year and Two years toggle",
					},
					caption: "Both prices, with the year's math done",
					span: 7,
					tall: true,
				},
				{
					image: {
						src: `${BR}/br-detail-type-wide.webp`,
						width: 1144,
						height: 720,
						alt: "The headline Oshawa and Durham Region websites, built first, with first in italic serif",
					},
					caption: "One italic serif word per headline",
					span: 5,
				},
				{
					image: {
						src: `${BR}/br-detail-steps.webp`,
						width: 2316,
						height: 1080,
						alt: "Three steps on honey, lagoon and peach gradient cards",
					},
					caption: "Three steps, three gradients",
					span: 5,
				},
				{
					image: {
						src: `${BR}/byrobbie-city.webp`,
						width: 2400,
						height: 1500,
						alt: "The byrobbie web design page for Whitby",
					},
					caption: "A page for each of five towns",
					span: 7,
					tall: true,
				},
				{
					image: {
						src: `${BR}/byrobbie-mobile.webp`,
						width: 1600,
						height: 2000,
						alt: "byrobbie.com on three phone screens",
					},
					caption: "Designed at 390 alongside 1440",
					span: 5,
					tall: true,
				},
			],
		},
		{
			id: "decisions",
			label: "Key decisions",
			type: "decisions",
			items: [
				{
					n: 1,
					num: "1",
					title: "Show the work before the pitch.",
					call: "The first screen's right side is three live client demos in floating windows.",
					why: "The real question is whether I can make their business look good. Three real local sites answer it faster than any headline.",
					image: {
						src: `${BR}/byrobbie-home.webp`,
						alt: "byrobbie.com first screen with the headline and three floating demo windows",
						width: 2400,
						height: 1500,
					},
				},
				{
					n: 2,
					num: "2",
					title: "Warm and playful beat cool and minimal.",
					call: "My first direction was restrained: one ground, a book serif, mono labels, square corners. I moved the whole system warmer.",
					why: "On paper, it looked like a studio that would ignore a roofer's email. So I tried the loudest pieces two ways and kept the better one: taped sticky notes beat flat tinted panels.",
					tradeoff:
						"Playful has to stay out of the way. The page reads perfectly well with motion turned off.",
					image: {
						src: `${BR}/byrobbie-options.webp`,
						alt: "Two versions of byrobbie's promises section: flat tinted panels and the kept taped sticky notes",
						width: 2400,
						height: 960,
					},
				},
				{
					n: 3,
					num: "3",
					title: "Prices in plain sight.",
					call: "Both plans sit on the page with what the first and second year cost, and a toggle to compare.",
					why: "“Contact us for a quote” reads as “expensive” to this audience. Doing the math turns a price into a decision.",
					tradeoff:
						"Competitors can see the prices. Clarity wins more trust than it gives away.",
					image: {
						src: `${BR}/byrobbie-pricing.webp`,
						alt: "byrobbie's two pricing plans with the first year totals",
						width: 2400,
						height: 1714,
					},
				},
			],
		},
		{
			id: "demos",
			label: "The demos",
			type: "media",
			caption:
				"Five live demo sites for real Durham Region businesses, each with its own direction drawn from the business's own work.",
			items: [
				{
					id: "byrobbie-demo-westhill",
					src: `${BR}/byrobbie-demo-westhill.webp`,
					alt: "West-Hill Landscaping demo site",
					width: 2048,
					height: 1463,
				},
				{
					id: "byrobbie-demo-dryhome",
					src: `${BR}/byrobbie-demo-dryhome.webp`,
					alt: "Dryhome Roofing demo site",
					width: 2048,
					height: 1463,
				},
				{
					id: "byrobbie-demo-dcd",
					src: `${BR}/byrobbie-demo-dcd.webp`,
					alt: "DCD Landscaping interlock demo site",
					width: 2048,
					height: 1463,
				},
				{
					id: "byrobbie-demo-emerald",
					src: `${BR}/byrobbie-demo-emerald.webp`,
					alt: "Emerald Professional Painters demo site",
					width: 2048,
					height: 1463,
				},
				{
					id: "byrobbie-demo-mhstoneworks",
					src: `${BR}/byrobbie-demo-mhstoneworks.webp`,
					alt: "MH Stoneworks stone masonry demo site",
					width: 2048,
					height: 1463,
				},
			],
		},
		{
			id: "outcome",
			label: "Outcome",
			type: "outcome",
			metrics: [
				{
					value: "97–100",
					label: "Lighthouse in all four categories, phone and desktop",
					short: "Lighthouse score",
				},
				{
					value: "5",
					label: "Live demo sites for real local businesses",
					short: "Live demo sites",
				},
				{
					value: "5 towns",
					label: "Local pages across Durham Region",
					short: "Local pages",
				},
			],
			shipped: "Live at byrobbie.com · self initiated · 2026",
		},
	],
} as const satisfies CaseStudy;
