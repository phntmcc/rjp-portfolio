import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { StarGlyph } from "@/components/home/star-glyph";
import { MarkLogo } from "@/components/layout/mark-logo";
import { SiteFooter } from "@/components/layout/site-footer";
import { Throwable } from "@/components/motion/throwable";
import { EntranceMain } from "@/components/navigation/entrance-main";
import { WorkGrid } from "@/components/work/work-grid";
import { projectsContent } from "@/content/projects";
import { getPhotographyPhotosPage } from "@/lib/photography";

// Static, regenerated hourly and after each admin upload (revalidatePhotoPages).
export const revalidate = 3600;

export const metadata: Metadata = {
	title: "Projects",
	description: projectsContent.subhead,
	alternates: {
		canonical: "/projects",
	},
	openGraph: {
		title: "Projects | Robbie Patterson",
		description: projectsContent.subhead,
		url: "/projects",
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
		title: "Projects | Robbie Patterson",
		description: projectsContent.subhead,
		images: ["/images/Opengraph.png"],
	},
};

const CARD_PHOTO_COUNT = 3;
const PEACH = "#ff7a59";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

export default async function ProjectsPage() {
	const { photos } = await getPhotographyPhotosPage({
		limit: CARD_PHOTO_COUNT,
	});

	return (
		<EntranceMain className="pg wk-page">
			<header className="wk-hero">
				<h1 className="wk-title font-display">
					<span className="sr-only">Selected work</span>
					<span aria-hidden className="wk-line">
						<span className="hero-word" style={step(0)}>
							Selected
						</span>{" "}
						<span className="hero-word" style={step(1)}>
							<span className="wk-pill">work</span>
						</span>
						<span className="wk-star">
							<Throwable className="size-full">
								<StarGlyph className="wk-deco-glyph size-full" color={PEACH} />
							</Throwable>
						</span>
						<span className="wk-mark">
							<Throwable className="size-full">
								<MarkLogo
									className="wk-deco-glyph size-full"
									color="var(--accent)"
								/>
							</Throwable>
						</span>
					</span>
				</h1>
				<p className="wk-sub enter-soft" style={step(2)}>
					Every project here has a full case study, from the problem to what
					happened once it was live.
				</p>
			</header>
			<WorkGrid photos={photos} />
			<SiteFooter />
		</EntranceMain>
	);
}
