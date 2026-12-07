/** The About page: one story, career first, then life off the clock. */

export type AboutPhoto = {
	src: string;
	width: number;
	height: number;
	alt: string;
};

const photo = (
	file: string,
	width: number,
	height: number,
	alt: string,
): AboutPhoto => ({ src: `/images/about/${file}.webp`, width, height, alt });

/** The page's one pastel, a soft red, and its deeper ink. */
export const ABOUT_PASTEL = "#ffc4bb";
export const ABOUT_RED = "#d6342a";

export type TripStop = {
	n: number;
	city: string;
	state: string;
	lat: number;
	lon: number;
	day: string;
	time: string;
	/** A charge as [from, to] percent, or a line of text. */
	chip: readonly [number, number] | string;
	photo: AboutPhoto;
};

export type CareerStop = {
	year: string;
	name: string;
	line: string;
};

export type CameraFrame = {
	id: string;
	place: string;
	caption: string;
	photo: AboutPhoto;
};

const stopPhoto = (file: string, alt: string) => photo(file, 675, 900, alt);

const POOL = photo(
	"austin-pool",
	900,
	1200,
	"A lit-up pool at night, seen from a balcony, with palms on an island in the middle.",
);

export const aboutContent = {
	meta: {
		title: "About",
		description:
			"I'm Robbie, a product and brand designer in Toronto. A short career story, how I work, and life off the clock.",
	},
	hello: {
		title: "I'm Robbie.",
		lead: "A product and brand designer in Toronto.",
		body: [
			"I've been designing for 6+ years. I started taking freelance clients in 2020 while I studied Interactive Media Design at Durham College, and graduated top of my program.",
			"Since then I've designed brands, websites and products at a marketing agency, at a media-tech startup building for CNN, Rolling Stone and NBC, and now at my own studio, byrobbie.",
		],
		time: { prefix: "It's ", suffix: " in Toronto" },
		photo: {
			src: "/images/portrait.jpg",
			width: 2000,
			height: 1333,
			alt: "Portrait of Robbie Patterson.",
		},
	},
	career: {
		title: "Career",
		stops: [
			{
				year: "2020",
				name: "Freelance",
				line: "Brands and websites for small businesses. Still going.",
			},
			{
				year: "2021",
				name: "Durham College",
				line: "Interactive Media Design. Top of the program.",
			},
			{
				year: "2021",
				name: "RealtyShop.ca",
				line: "Internship: property sites and identities.",
			},
			{
				year: "2022",
				name: "Cactus Marketing",
				line: "Agency work: Fitnetic, Haller AI, Sapien and more.",
			},
			{
				year: "2024",
				name: "Wayward",
				line: "Interfaces for CNN, Rolling Stone and NBC.",
			},
			{
				year: "2026",
				name: "KPDI",
				line: "Contract UX/UI: campaigns and case studies.",
			},
			{
				year: "2026",
				name: "byrobbie",
				line: "My own studio, for local businesses.",
			},
		] satisfies readonly CareerStop[],
		link: { label: "Read the full resume", href: "/resume" },
	},
	work: {
		title: "How I work",
		points: [
			{
				title: "Sweat the small stuff.",
				body: "The details are where a design starts to feel considered: the type, the spacing, the moment something moves.",
			},
			{
				title: "Design all the way to launch.",
				body: "I know HTML and CSS well, so I design things that can be built, and I stay close until they ship.",
			},
			{
				title: "One brand, everywhere.",
				body: "A brand should feel the same on a business card, a website and inside the product.",
			},
		],
	},
	off: {
		title: "Off the clock.",
		body: "Outside work you'll find me behind a camera, on a road trip, at a Jon Bellion show, or up early for a race.",
	},
	camera: {
		label: "Photography and places",
		body: "I bring my Fujifilm X-T30 II everywhere I travel. It makes me slow down and notice the small things most people walk past.",
		link: { label: "See all my photos", href: "/photography" },
		frames: [
			{
				id: "los-angeles",
				place: "Los Angeles",
				caption: "Venice Beach skatepark at sunset.",
				photo: photo(
					"stamp-los-angeles",
					600,
					900,
					"A skater holding his board at the edge of the Venice Beach skatepark, the sun low behind the bowls.",
				),
			},
			{
				id: "crete",
				place: "Crete, Greece",
				caption: "Palm trees and a very blue pool.",
				photo: photo(
					"stamp-crete",
					900,
					675,
					"Tall palm trees around a bright blue hotel pool with a wooden footbridge.",
				),
			},
			{
				id: "london",
				place: "London",
				caption: "A red Ferrari cruising through Mayfair.",
				photo: photo(
					"stamp-london",
					675,
					900,
					"A red Ferrari on a Mayfair street between black cars, a cab and brick buildings.",
				),
			},
			{
				id: "new-york",
				place: "New York",
				caption:
					"The Ghostbusters firehouse, the morning of a Jon Bellion show.",
				photo: photo(
					"stamp-new-york",
					675,
					900,
					"The brick Hook and Ladder 8 firehouse with its red door and the Ghostbusters sign.",
				),
			},
			{
				id: "iceland",
				place: "Iceland",
				caption: "Inside the Katla ice cave.",
				photo: photo(
					"ice-tunnel",
					1067,
					1600,
					"A tunnel of clear blue ice with a rope along one wall, light at the far end.",
				),
			},
			{
				id: "las-vegas",
				place: "Las Vegas",
				caption: "Tomahawk steak at Gordon Ramsay Steak.",
				photo: photo(
					"stamp-las-vegas",
					675,
					900,
					"A tomahawk steak on a white plate with watercress, on a polished wood table.",
				),
			},
			{
				id: "northern-ireland",
				place: "Northern Ireland",
				caption: "Hiking the Giant's Causeway.",
				photo: photo(
					"stamp-northern-ireland",
					675,
					900,
					"Green clifftops above the sea at the Giant's Causeway, hikers on the path.",
				),
			},
			{
				id: "austin",
				place: "Austin",
				caption: "The end of a 2,600 km road trip.",
				photo: POOL,
			},
		] satisfies readonly CameraFrame[],
		/** A stamp with no photo. */
		extra: "Florida",
	},
	trip: {
		label: "The road trip",
		body: "I picked up my Model 3 in June 2024. Six months later I drove it 2,600 km to Austin for Christmas: two days, one night in Nashville, and a photo at every charger.",
		start: { city: "Toronto", state: "ON", lat: 43.6532, lon: -79.3832 },
		stops: [
			{
				n: 1,
				city: "Fredonia",
				state: "NY",
				lat: 42.4539,
				lon: -79.3087,
				day: "Dec 27",
				time: "8:32 AM",
				chip: [21, 80],
				photo: stopPhoto(
					"stop-01-fredonia",
					"The red Model 3 parked at a Supercharger, bare trees and old snow behind it.",
				),
			},
			{
				n: 2,
				city: "Erie",
				state: "PA",
				lat: 42.0496,
				lon: -80.0865,
				day: "Dec 27",
				time: "9:55 AM",
				chip: [58, 85],
				photo: stopPhoto(
					"stop-02-erie",
					"The car at a row of Superchargers under a grey sky, a hotel behind.",
				),
			},
			{
				n: 3,
				city: "Seville",
				state: "OH",
				lat: 41.0356,
				lon: -81.865,
				day: "Dec 27",
				time: "12:10 PM",
				chip: [24, 82],
				photo: stopPhoto(
					"stop-03-seville",
					"The car head on at a charger, the sun low behind bare trees.",
				),
			},
			{
				n: 4,
				city: "Columbus",
				state: "OH",
				lat: 40.1175,
				lon: -83.0106,
				day: "Dec 27",
				time: "1:54 PM",
				chip: [39, 80],
				photo: stopPhoto(
					"stop-04-columbus",
					"A close three-quarter view of the car, road grime on its paint, plugged in at a charger.",
				),
			},
			{
				n: 5,
				city: "Florence",
				state: "KY",
				lat: 39.0115,
				lon: -84.6402,
				day: "Dec 27",
				time: "4:41 PM",
				chip: [18, 84],
				photo: stopPhoto(
					"stop-05-florence",
					"The car beside a blue Model 3 at a charger in front of a stone wall.",
				),
			},
			{
				n: 6,
				city: "Brownsville",
				state: "KY",
				lat: 37.0395,
				lon: -86.2117,
				day: "Dec 27",
				time: "6:42 PM",
				chip: [26, 80],
				photo: stopPhoto(
					"stop-06-brownsville",
					"The car lit by a flash at a charger after dark.",
				),
			},
			{
				n: 7,
				city: "Nashville",
				state: "TN",
				lat: 36.1645,
				lon: -86.792,
				day: "Dec 27",
				time: "8:11 PM",
				chip: "Halfway. Hotel night.",
				photo: stopPhoto(
					"stop-07-nashville",
					"The car parked on a city street at night, headlights on, office towers behind.",
				),
			},
			{
				n: 8,
				city: "Lakeland",
				state: "TN",
				lat: 35.2024,
				lon: -89.7947,
				day: "Dec 28",
				time: "7:28 AM",
				chip: [22, 86],
				photo: stopPhoto(
					"stop-08-lakeland",
					"The car at the end of a long row of chargers on an overcast morning.",
				),
			},
			{
				n: 9,
				city: "Brinkley",
				state: "AR",
				lat: 34.905,
				lon: -91.2,
				day: "Dec 28",
				time: "8:56 AM",
				chip: [55, 82],
				photo: stopPhoto(
					"stop-09-brinkley",
					"The car at a charger in thick fog, the lot fading to white behind it.",
				),
			},
			{
				n: 10,
				city: "Hope",
				state: "AR",
				lat: 33.6807,
				lon: -93.6067,
				day: "Dec 28",
				time: "12:14 PM",
				chip: [17, 80],
				photo: stopPhoto(
					"stop-10-hope",
					"The car between a Cybertruck and a white Model 3 at a rainy charger.",
				),
			},
			{
				n: 11,
				city: "New Boston",
				state: "TX",
				lat: 33.4698,
				lon: -94.4544,
				day: "Dec 28",
				time: "1:31 PM",
				chip: [49, 90],
				photo: stopPhoto(
					"stop-11-new-boston",
					"The car head on at a wet charger, power lines overhead.",
				),
			},
			{
				n: 12,
				city: "Austin",
				state: "TX",
				lat: 30.156,
				lon: -97.7317,
				day: "Dec 28",
				time: "11:06 PM",
				chip: "Made it.",
				photo: stopPhoto(
					"stop-12-austin",
					"The car parked at night behind a painted line that reads Tow away zone.",
				),
			},
		] satisfies readonly TripStop[],
		arrived: "Made it.",
		end: { caption: "Worth it.", photo: POOL },
	},
	music: {
		label: "Music",
		body: "I've been listening to Jon Bellion since around 2013, and Overwhelming is still my favourite. I've seen him live four times.",
		stubs: [
			{
				year: "2016",
				venue: "Phoenix Concert Theatre",
				city: "Toronto",
				photo: photo(
					"jb-phoenix-2016",
					1080,
					608,
					"Jon Bellion in silhouette at the mic, blue stage lights fanning out over the crowd.",
				),
			},
			{
				year: "2017",
				venue: "Rebel",
				city: "Toronto",
				photo: photo(
					"jb-rebel-stage-2017",
					860,
					576,
					"Jon Bellion crouched at the front of the stage with his mic, blue spotlights fanning out behind him.",
				),
			},
			{
				year: "2019",
				venue: "Greek Theatre",
				city: "Los Angeles",
				photo: photo(
					"jb-greek-2019",
					750,
					561,
					"The band on a stage framed by pink light arches, with a 7 13 '19 date stamp in the corner.",
				),
				note: "LawrenceTheBand used my photo from this show and credited me.",
				link: {
					label: "See the credit",
					href: "https://www.instagram.com/p/Bz6Y9qohu7l/",
				},
			},
			{
				year: "2025",
				venue: "Forest Hills Stadium",
				city: "New York",
				photo: photo(
					"jb-forest-hills-2025",
					1200,
					900,
					"A packed stadium at dusk, hands up, with Jon Bellion on the big screen beside the stage.",
				),
			},
		],
		ice: {
			before: "In Iceland I stood in the ice cave where he filmed ",
			link: {
				label: "the WASH video",
				href: "https://youtu.be/4uS4DOHNXvg",
			},
			after: ", a few weeks before it melted.",
			photo: photo(
				"ice-mouth",
				1067,
				1600,
				"Looking out of the ice cave's mouth at dark, snow-streaked mountains.",
			),
		},
		record: {
			idle: "Tap to drop the needle",
			playing: "Now spinning: Overwhelming",
		},
	},
	f1: {
		label: "F1",
		body: "I've always loved cars, and racing is that love at full speed. Max Verstappen is what pulled me in. Watching someone drive that precisely, lap after lap, earned my respect fast.",
		game: {
			title: "Lights out. How fast are you?",
			context: "F1 drivers react in about 0.2 seconds.",
			jump: "Jump start",
			start: "Start",
			wait: "Wait for lights out",
			again: "Go again",
			noBest: "No best yet",
		},
	},
	running: {
		label: "Running",
		body: "And I'm training for my first half marathon, in 2027.",
		km: 21.1,
		marks: [5, 10, 15, 20],
		bib: {
			event: "Half marathon",
			year: "2027",
			number: "21.1",
			name: "Robbie",
			city: "Toronto",
		},
	},
	sayHi: {
		title: "That's me. If you'd like to work together, say hi.",
		primary: "Say hi",
		secondary: { label: "See my work", href: "/projects" },
		photo: photo(
			"car-delivery",
			1050,
			1400,
			"Robbie standing beside his red Model 3 on delivery day, a white bow on the windshield.",
		),
		caption: "Delivery day, June 2024.",
	},
} as const;

export type MusicStub = (typeof aboutContent.music.stubs)[number];
