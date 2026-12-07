import type { Metadata } from "next";
import { AboutHero } from "@/components/about/about-hero";
import { CameraRoll } from "@/components/about/camera-roll";
import { CareerRoute } from "@/components/about/career-route";
import { F1Lights } from "@/components/about/f1-lights";
import { HowIWork } from "@/components/about/how-i-work";
import { Music } from "@/components/about/music";
import { OffTheClock } from "@/components/about/off-the-clock";
import { RoadTrip } from "@/components/about/road-trip";
import { RunLine } from "@/components/about/run-line";
import { SayHi } from "@/components/about/say-hi";
import { SiteFooter } from "@/components/layout/site-footer";
import { EntranceMain } from "@/components/navigation/entrance-main";
import { aboutContent } from "@/content/about";

const { description } = aboutContent.meta;

export const metadata: Metadata = {
	title: aboutContent.meta.title,
	description,
	alternates: {
		canonical: "/about",
	},
	openGraph: {
		title: "About | Robbie Patterson",
		description,
		url: "/about",
	},
	twitter: {
		card: "summary_large_image",
		title: "About | Robbie Patterson",
		description,
	},
};

export default function AboutPage() {
	return (
		<EntranceMain className="pg ab-page">
			<AboutHero />
			<CareerRoute />
			<HowIWork />
			<OffTheClock>
				<CameraRoll />
				<RoadTrip />
				<Music />
				<F1Lights />
				<RunLine />
			</OffTheClock>
			<SayHi />
			<SiteFooter />
		</EntranceMain>
	);
}
