import type { Metadata } from "next";
import { HomeClosing } from "@/components/home/home-closing";
import { HomeHero } from "@/components/home/home-hero";
import { SiteFooter } from "@/components/layout/site-footer";
import { EntranceMain } from "@/components/navigation/entrance-main";
import { WorkGrid } from "@/components/work/work-grid";
import { site } from "@/content/home";
import { getPhotographyPhotosPage } from "@/lib/photography";

// Static, regenerated hourly and after each admin upload (revalidatePhotoPages).
export const revalidate = 3600;

export const metadata: Metadata = {
	title: site.title,
	description: site.description,
	alternates: {
		canonical: "/",
	},
};

const CARD_PHOTO_COUNT = 3;

export default async function Home() {
	const { photos } = await getPhotographyPhotosPage({
		limit: CARD_PHOTO_COUNT,
	});

	return (
		<EntranceMain className="home-page">
			<HomeHero />
			<WorkGrid photos={photos} />
			<HomeClosing />
			<SiteFooter />
		</EntranceMain>
	);
}
