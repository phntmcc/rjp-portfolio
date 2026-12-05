import type { CaseStudy, CaseStudyImage } from "@/content/case-studies/types";

const TD = "/images/projects/tigers-den";

const phone = (name: string, alt: string): CaseStudyImage => ({
	src: `${TD}/${name}.webp`,
	width: 1109,
	height: 2400,
	alt,
});

const photo = (
	name: string,
	alt: string,
	orientation: "landscape" | "portrait",
): CaseStudyImage => ({
	src: `${TD}/${name}.webp`,
	width: orientation === "landscape" ? 2400 : 1600,
	height: orientation === "landscape" ? 1600 : 2400,
	alt,
});

export const tigersDenCaseStudy = {
	slug: "tigers-den",
	index: "03",
	name: "Tiger's Den Gym",
	tagline: "A local gym nobody could find, put on the map for free.",
	summary:
		"Tiger's Den's first brand and website, built to fill classes from local search with no ad budget behind it.",
	accent: "#c21807",
	pastel: "#f5d0cc",
	liveUrl: "https://tigersden.webflow.io/",
	card: {
		client: "Tiger's Den Gym",
		title: "Tiger's Den",
		media: "browser",
		image: {
			src: `${TD}/tigers-den-card-wide.webp`,
			width: 1600,
			height: 1508,
			alt: "The Tiger's Den Gym home page",
		},
	},
	stage: {
		pieces: [
			{
				id: "red-gloves",
				kind: "print",
				image: {
					src: `${TD}/td-photo-red-gloves.webp`,
					width: 2400,
					height: 1600,
					alt: "A boxer in red gloves against the gym's red wall",
				},
				width: "clamp(130px, 12vw, 300px)",
				x: 10,
				y: 32,
				tilt: -7,
				depth: 0.8,
			},
			{
				id: "veteran",
				kind: "print",
				image: {
					src: `${TD}/td-photo-veteran-red.webp`,
					width: 1600,
					height: 2400,
					alt: "A boxer in a beanie and gloves against the red wall",
				},
				width: "clamp(110px, 9.5vw, 240px)",
				x: 90,
				y: 31,
				tilt: 6,
				depth: 0.6,
			},
			{
				id: "mark",
				kind: "print",
				image: {
					src: `${TD}/td-logo-mark-on-red.webp`,
					width: 1000,
					height: 1000,
					alt: "The Tiger's Den mark in white on red",
				},
				width: "clamp(100px, 9vw, 220px)",
				x: 9,
				y: 75,
				tilt: 5,
				depth: 0.5,
			},
			{
				id: "wraps",
				kind: "print",
				image: {
					src: `${TD}/td-photo-hand-wraps-bw.webp`,
					width: 2400,
					height: 1600,
					alt: "A boxer in hand wraps, in black and white",
				},
				width: "clamp(130px, 12vw, 300px)",
				x: 91,
				y: 74,
				tilt: -5,
				depth: 0.9,
			},
			{
				id: "flame",
				kind: "sticker",
				sticker: "flame",
				width: "auto",
				x: 20,
				y: 16,
				tilt: -8,
				depth: 1,
				mobile: { x: 11, y: 15, width: "auto" },
			},
			{
				id: "timer",
				kind: "sticker",
				sticker: "timer",
				width: "auto",
				x: 80,
				y: 17,
				tilt: 6,
				depth: 0.7,
				mobile: { x: 88, y: 15, width: "auto" },
			},
		],
	},
	metaSentence: "Three weeks with Tiger's Den Gym in Oshawa, Ontario.",
	hero: {
		src: `${TD}/tigers-den-cover.webp`,
		alt: "Tiger's Den Gym homepage",
		caption: "Homepage",
	},
	meta: [
		{
			label: "Role",
			kind: "tags",
			tags: ["Brand Identity", "UX/UI", "Web Design", "Photography", "SEO"],
		},
		{
			label: "Timeline",
			kind: "text",
			value: "2022 · 3 weeks",
		},
		{
			label: "Client",
			kind: "text",
			value: "Tiger's Den Gym · Oshawa, ON",
		},
	],
	sections: [
		{
			id: "setup",
			label: "The setup",
			type: "brief",
			pull: "A gym with a real reputation in the room and a total blank outside it.",
			pullHighlight: "a total blank",
			situation:
				"Classes filled on word of mouth. No website, no search listing, no brand.",
			ask: "Give it a brand, then a site that turns a search into a free class.",
		},
		{
			id: "brand",
			label: "The brand",
			type: "identity",
			heading: "A tiger, a red and not much else.",
			body: "One line-drawn mark and a two-colour lockup, in seven versions.",
			logos: [
				{
					src: `${TD}/td-logo-icon-white.svg`,
					alt: "The Tiger's Den mark in white on red",
					width: 848,
					height: 761,
					ground: "#c21807",
					hero: true,
				},
				{
					src: `${TD}/td-logo-fulllogo-white-red.svg`,
					alt: "The Tiger's Den lockup in white and red on black",
					width: 3346,
					height: 988,
					ground: "#121212",
					note: "On the site",
					dark: true,
				},
				{
					src: `${TD}/td-logo-fulllogo-white.svg`,
					alt: "The Tiger's Den lockup with white type on black",
					width: 3346,
					height: 988,
					ground: "#1a1a1a",
					note: "White type",
					dark: true,
				},
				{
					src: `${TD}/td-logo-fulllogo-black-red.svg`,
					alt: "The Tiger's Den lockup in black and red on white",
					width: 3346,
					height: 988,
					ground: "#ffffff",
					note: "On light",
				},
				{
					src: `${TD}/td-logo-icon-black.svg`,
					alt: "The Tiger's Den mark in black on white",
					width: 848,
					height: 761,
					ground: "#ffffff",
					note: "One colour",
				},
			],
			palette: [
				{
					name: "Tigers Red",
					hex: "#C21807",
					role: "Actions, outlines, prices and one phrase per headline",
					dark: true,
				},
				{
					name: "Charcoal Black",
					hex: "#121212",
					role: "The ground under everything",
					dark: true,
				},
				{
					name: "Overlay",
					hex: "#1A1A1A",
					role: "At 75% over every photo, so stock reads as one shoot",
					dark: true,
				},
				{
					name: "Surface White",
					hex: "#FFFFFF",
					role: "Type and cards",
				},
			],
			faces: [
				{
					font: "inter",
					name: "Inter",
					role: "The only typeface. Weight does the work.",
					sample: "Expert Kickboxing and Boxing Training at Tiger's Den Gym",
					sampleAccent: "Tiger's Den Gym",
					weights: [
						{ weight: 700, label: "Headlines, tracked tight" },
						{ weight: 600, label: "Buttons" },
						{ weight: 400, label: "Body" },
					],
				},
			],
			rules: [
				{
					label: "A pill for every action",
					shape: {
						kind: "pill",
						text: "Book First Class Free",
						background: "#c21807",
						color: "#ffffff",
						font: "inter",
						weight: 600,
					},
				},
				{
					label: "A pill for every label",
					shape: {
						kind: "pill",
						text: "Adult Kickboxing",
						background: "#121212",
						color: "#ffffff",
						border: "2px solid #c21807",
						font: "inter",
						weight: 500,
					},
				},
				{
					label: "16px for cards and images",
					shape: {
						kind: "box",
						radius: 16,
						background: "#121212",
					},
				},
			],
		},
		{
			id: "page",
			label: "The page",
			type: "scroll",
			heading: "One page, one way in.",
			body: "Nine classes, two price sets and one call to action: Book First Class Free, five times.",
			url: "tigersden.webflow.io",
			desktop: {
				src: `${TD}/td-scroll-desktop.webp`,
				width: 1440,
				height: 13241,
				alt: "The whole Tiger's Den home page, top to bottom",
			},
			phone: [
				{
					src: `${TD}/td-scroll-mobile-1.webp`,
					width: 390,
					height: 9392,
					alt: "The Tiger's Den home page on a phone, top to bottom",
				},
				{
					src: `${TD}/td-mobile-full-2.webp`,
					width: 390,
					height: 9392,
					alt: "",
				},
			],
		},
		{
			id: "block",
			label: "The block",
			type: "anatomy",
			heading: "One block, nine classes.",
			body: "Every class gets the same four parts, in the same order.",
			image: {
				src: `${TD}/td-site-adult-block.webp`,
				width: 2160,
				height: 1360,
				alt: "The Adult Kickboxing class block: a photo, a badge, a headline and three checks",
			},
			spots: [
				{
					x: 68,
					y: 27.9,
					title: "The badge",
					note: "Class name in a pill, outlined in red.",
				},
				{
					x: 92,
					y: 34.6,
					title: "The headline",
					note: "Inter 700, tracked tight.",
				},
				{
					x: 72.6,
					y: 59.3,
					title: "Three checks",
					note: "Three reasons. Never more.",
				},
				{
					x: 49.5,
					y: 12.5,
					title: "The photo",
					note: "16px corners. It swaps sides block to block.",
				},
			],
		},
		{
			id: "details",
			label: "Details",
			type: "details",
			heading: "The red is rationed.",
			body: "Red marks actions and one phrase per headline. Once, it fills the screen.",
			tiles: [
				{
					image: {
						src: `${TD}/td-ui-dropdown.webp`,
						width: 1680,
						height: 1520,
						alt: "The Gym Benefits menu open over the hero, listing every class",
					},
					caption: "Every class behind one menu",
					span: 7,
					tall: true,
				},
				{
					image: {
						src: `${TD}/td-ui-pricing-card.webp`,
						width: 940,
						height: 1170,
						alt: "A white membership card on red with a black Book First Class Free button",
					},
					caption: "On red, the button turns black",
					span: 5,
					tall: true,
				},
				{
					image: {
						src: `${TD}/td-ui-force-text.webp`,
						width: 1378,
						height: 1146,
						alt: "A class headline with one phrase set in red",
					},
					caption: "One red phrase per headline",
					span: 6,
				},
				{
					image: {
						src: `${TD}/td-ui-prebook.webp`,
						width: 1378,
						height: 1246,
						alt: "Personal training with four session packs priced in red",
					},
					caption: "Four session packs, priced in red",
					span: 6,
				},
				{
					image: {
						src: `${TD}/td-ui-button.webp`,
						width: 492,
						height: 202,
						alt: "The red Book First Class Free pill",
					},
					caption: "One label, five times",
					span: 4,
				},
				{
					image: {
						src: `${TD}/td-ui-free-class.webp`,
						width: 1442,
						height: 550,
						alt: "Claim Your First Free Class, with Call or Text and Email pills",
					},
					caption: "Call, text or email. Nothing else.",
					span: 4,
				},
				{
					image: {
						src: `${TD}/td-ui-mobile-nav.webp`,
						width: 1170,
						height: 471,
						alt: "The mobile header with the lockup and a three by three dot menu",
					},
					caption: "A dot-grid menu",
					span: 4,
				},
			],
		},
		{
			id: "mobile",
			label: "Mobile",
			type: "flow",
			heading: "Reflowed, not shrunk.",
			body: "Prices go two by two, cards stack, and the dot menu turns into an X.",
			steps: [
				{
					image: phone(
						"td-mobile-hero",
						"The Tiger's Den first screen on a phone",
					),
					caption: "The first screen",
				},
				{
					image: phone("td-mobile-menu", "The open mobile menu"),
					caption: "The dots become an X",
				},
				{
					image: phone("td-mobile-classes", "Class cards stacked one per row"),
					caption: "One class per row",
				},
				{
					image: phone("td-mobile-feature", "A class block on a phone"),
					caption: "Badge, headline, checks",
				},
				{
					image: phone(
						"td-mobile-prebook",
						"Personal training with session prices two by two",
					),
					caption: "Four prices, two by two",
				},
				{
					image: phone("td-mobile-pricing", "Membership cards stacked on red"),
					caption: "Membership, on red",
				},
				{
					image: phone("td-mobile-about", "The free class call to action"),
					caption: "One free class",
				},
			],
		},
		{
			id: "shoot",
			label: "The shoot",
			type: "photos",
			heading: "Then I went back with a camera.",
			body: "After launch I went back and shot the members against the gym's red wall; the live site still runs on stock photos.",
			rows: [
				{
					images: [
						photo(
							"td-photo-red-gloves",
							"A boxer in a red shirt and red gloves, guard up, against the red wall",
							"landscape",
						),
					],
				},
				{
					images: [
						photo(
							"td-photo-red-wraps-guard",
							"A woman in a red top holds red hand wraps up to her face against the red wall",
							"portrait",
						),
						photo(
							"td-photo-hand-wraps-bw",
							"A bearded boxer in white hand wraps, fists raised, in black and white",
							"landscape",
						),
						photo(
							"td-photo-veteran-red",
							"An older boxer in a beanie and Rival gloves against the red wall",
							"portrait",
						),
					],
				},
				{
					pair: true,
					images: [
						photo(
							"td-photo-fists-raised-bw",
							"A man in a long-sleeved top with his fists up beside a Rival bag, in black and white",
							"landscape",
						),
						photo(
							"td-photo-hood-gloves-bw",
							"A boxer in a hood and glasses with his gloves up, in black and white",
							"landscape",
						),
					],
				},
				{
					images: [
						photo(
							"td-photo-double-end-bag",
							"A double-end bag hanging in the gym",
							"portrait",
						),
						photo(
							"td-photo-ring-round-two",
							"The ring, with a Round 2 card in the corner",
							"landscape",
						),
						photo(
							"td-photo-heavy-bags",
							"Heavy bags hanging along the red wall",
							"portrait",
						),
					],
				},
				{
					pair: true,
					images: [
						photo(
							"td-photo-tattoo-bw",
							"A bearded boxer with tattooed arms and black wraps, in black and white",
							"landscape",
						),
						photo(
							"td-photo-curls-wraps-bw",
							"A curly-haired man in a black T-shirt and hand wraps beside a Rival bag, in black and white",
							"landscape",
						),
					],
				},
				{
					images: [
						{
							src: `${TD}/td-photo-gym-ropes.webp`,
							width: 2048,
							height: 1463,
							alt: "The gym's members lined up along the ring ropes with their guards up, in black and white",
						},
					],
				},
			],
		},
		{
			id: "payoff",
			label: "The payoff",
			type: "spotlight",
			heading: "A gym with no ad budget, found on Google every day.",
			metric: {
				value: "16,847",
				label: "users found the gym since launch, with zero ad spend behind it",
			},
			steps: ["Search", "Land", "Book free class", "Walk in"],
			body: "Pages built around local searches, plus a Google listing for Maps. Organic leads every channel at 62%.",
			media: {
				src: `${TD}/td-analytics-organic.webp`,
				alt: "Google Analytics showing organic search leading the gym's traffic",
				orientation: "portrait",
			},
		},
		{
			id: "standing",
			label: "Where it stands",
			type: "outcome",
			metrics: [
				{
					value: "62%",
					label: "From organic search, the top channel by far",
					short: "From organic search",
				},
				{
					value: "$0",
					label: "Spent on ads or paid social, ever",
					short: "On ads, ever",
				},
				{
					value: "First",
					label: "Website and search presence in the gym's history",
					short: "Website in its history",
				},
			],
			shipped: "Shipped · the gym's first website · still running on organic",
		},
	],
} as const satisfies CaseStudy;
