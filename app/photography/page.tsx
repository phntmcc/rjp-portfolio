import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { EntranceMain } from "@/components/navigation/entrance-main";
import { PhotoStage } from "@/components/photography/photo-stage";
import { PhotographyBoard } from "@/components/photography/photography-board";
import { photographyContent } from "@/content/photography";
import {
	getPhotographyLocations,
	getPhotographyPhotosPage,
} from "@/lib/photography";

type PhotographyPageProps = {
	searchParams: Promise<{ location?: string }>;
};

export const metadata: Metadata = {
	title: "Photography",
	description: photographyContent.subhead,
	alternates: {
		canonical: "/photography",
	},
	openGraph: {
		title: "Photography | Robbie Patterson",
		description: photographyContent.subhead,
		url: "/photography",
		images: [
			{
				url: "/images/Opengraph.png",
				width: 1200,
				height: 630,
				alt: "Robbie Patterson social preview",
			},
		],
	},
	twitter: {
		card: "summary_large_image",
		title: "Photography | Robbie Patterson",
		description: photographyContent.subhead,
		images: ["/images/Opengraph.png"],
	},
};

export default async function PhotographyPage({
	searchParams,
}: PhotographyPageProps) {
	const { location } = await searchParams;
	const activeLocation = location?.trim() || undefined;
	const [initialPage, locations] = await Promise.all([
		getPhotographyPhotosPage({ locationSlug: activeLocation }),
		getPhotographyLocations(),
	]);

	return (
		<EntranceMain className="pg ph-page" morph="photography">
			<PhotoStage photos={initialPage.photos} />
			{/* Remounts only when the server's notion of the location changes, so a
			    real navigation resets the board while the in-page filter (which
			    mirrors itself into the URL client-side) keeps its state. */}
			<PhotographyBoard
				key={activeLocation ?? "all"}
				initialPhotos={initialPage.photos}
				initialHasMore={initialPage.hasMore}
				locations={locations}
				activeLocation={activeLocation}
			/>
			<SiteFooter />
		</EntranceMain>
	);
}
