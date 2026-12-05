import { ImageResponse } from "next/og";
import {
	getAllCaseStudySlugs,
	getCaseStudyBySlug,
} from "@/content/case-studies";
import {
	OG_COLORS,
	OG_CONTENT_TYPE,
	OG_SIZE,
	tracking,
} from "@/lib/og/constants";
import { loadOgFonts, OG_DISPLAY, OG_SANS } from "@/lib/og/fonts";
import { publicImageDataUrl } from "@/lib/og/images";
import { OgImg, OgMark } from "@/lib/og/parts";

export const runtime = "nodejs";
/* One alt for every study: a per-study alt needs generateImageMetadata,
   which stops these cards being built at deploy. The study's name and
   tagline still travel in og:title and og:description. */
export const alt =
	"Case study by Robbie Patterson: the project name, its tagline and a framed cover image";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

type ImageProps = {
	params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
	return getAllCaseStudySlugs().map((slug) => ({ slug }));
}

/** The framed cover: 16:9, like the covers themselves. */
const FRAME_WIDTH = 700;
const FRAME_HEIGHT = Math.round((FRAME_WIDTH * 9) / 16);
const FRAME_BORDER = 10;

/** Long titles step down so they hold one line in the left column. */
function titleSize(title: string) {
	return title.length > 9 ? 96 : 116;
}

/**
 * A case study's share card: its stage in miniature. The study's pastel,
 * the client line, title and tagline as on the stage, and the cover as a
 * tilted, framed print running off the right edge.
 */
export default async function Image({ params }: ImageProps) {
	const { slug } = await params;
	const caseStudy = getCaseStudyBySlug(slug);
	if (!caseStudy) {
		return new Response("Not found", { status: 404 });
	}

	const inner = {
		width: FRAME_WIDTH - FRAME_BORDER * 2,
		height: FRAME_HEIGHT - FRAME_BORDER * 2,
	};
	const [fonts, cover] = await Promise.all([
		loadOgFonts(),
		publicImageDataUrl(caseStudy.hero.src, {
			width: Math.round(inner.width * 1.5),
			height: Math.round(inner.height * 1.5),
		}),
	]);
	const { title, client } = caseStudy.card;
	const accent = caseStudy.accent ?? OG_COLORS.accent;
	const titlePx = titleSize(title);

	return new ImageResponse(
		<div
			style={{
				display: "flex",
				width: "100%",
				height: "100%",
				position: "relative",
				overflow: "hidden",
				backgroundColor: caseStudy.pastel,
				color: OG_COLORS.ink,
			}}
		>
			<OgMark
				size={44}
				color={accent}
				style={{ position: "absolute", top: 64, left: 72 }}
			/>

			<div
				style={{
					display: "flex",
					position: "absolute",
					top: 128,
					left: 676,
					width: FRAME_WIDTH,
					height: FRAME_HEIGHT,
					padding: FRAME_BORDER,
					borderRadius: 28,
					backgroundColor: OG_COLORS.surface,
					boxShadow:
						"0 4px 10px rgba(20, 20, 20, 0.06), 0 30px 60px rgba(20, 20, 20, 0.18)",
					transform: "rotate(5deg)",
				}}
			>
				<div
					style={{
						display: "flex",
						width: inner.width,
						height: inner.height,
						borderRadius: 18,
						overflow: "hidden",
					}}
				>
					<OgImg src={cover} width={inner.width} height={inner.height} />
				</div>
			</div>

			<div
				style={{
					display: "flex",
					flexDirection: "column",
					justifyContent: "center",
					position: "absolute",
					top: 0,
					bottom: 0,
					left: 72,
					width: 540,
				}}
			>
				<div
					style={{
						display: "flex",
						fontFamily: OG_SANS,
						fontWeight: 600,
						fontSize: 19,
						letterSpacing: 3.8,
						textTransform: "uppercase",
						color: "rgba(20, 20, 20, 0.62)",
					}}
				>
					{client}
				</div>
				<div
					style={{
						display: "flex",
						marginTop: 14,
						marginLeft: -4,
						fontFamily: OG_DISPLAY,
						fontWeight: 800,
						fontSize: titlePx,
						lineHeight: 0.95,
						letterSpacing: tracking(titlePx, -0.045),
						whiteSpace: "nowrap",
					}}
				>
					{title}
				</div>
				<div
					style={{
						display: "flex",
						marginTop: 26,
						maxWidth: 440,
						fontFamily: OG_SANS,
						fontWeight: 500,
						fontSize: 32,
						lineHeight: 1.2,
						letterSpacing: tracking(32, -0.015),
						color: OG_COLORS.inkSoft,
						textWrap: "balance",
					}}
				>
					{caseStudy.tagline}
				</div>
			</div>

			<div
				style={{
					display: "flex",
					position: "absolute",
					left: 72,
					bottom: 60,
					fontFamily: OG_SANS,
					fontWeight: 600,
					fontSize: 20,
					letterSpacing: tracking(20, 0.01),
					color: "rgba(20, 20, 20, 0.6)",
				}}
			>
				Case study by Robbie Patterson
			</div>
		</div>,
		{ ...size, fonts },
	);
}
