import { ImageResponse } from "next/og";
import { getCaseStudyBySlug } from "@/content/case-studies";
import { readableOn } from "@/lib/color";
import {
	OG_COLORS,
	OG_CONTENT_TYPE,
	OG_HOST,
	OG_SIZE,
	tracking,
} from "@/lib/og/constants";
import { loadOgFonts, OG_DISPLAY, OG_SANS } from "@/lib/og/fonts";
import { portraitDataUrl } from "@/lib/og/images";
import {
	OgMark,
	OgPortraitPill,
	OgStar,
	PORTRAIT_PILL_ZOOM,
} from "@/lib/og/parts";

export const runtime = "nodejs";
export const alt =
	"Robbie Patterson, UX/UI and brand designer in Toronto: Hi, I'm Robbie. I design products.";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

const HEADLINE = 104;

/**
 * The site's default share card: the home hero on the cream ground, with
 * "products" in ScopeGuard's blue pill, as the hero shows it.
 */
export default async function Image() {
	const [fonts, portrait] = await Promise.all([
		loadOgFonts(),
		portraitDataUrl({
			width: Math.round(HEADLINE * 1.42) * 2,
			height: Math.round(HEADLINE * 0.8) * 2,
			zoom: PORTRAIT_PILL_ZOOM,
		}),
	]);
	const pill = getCaseStudyBySlug("scopeguard")?.accent ?? OG_COLORS.accent;

	const line = {
		display: "flex",
		alignItems: "center",
		position: "relative",
	} as const;

	return new ImageResponse(
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				width: "100%",
				height: "100%",
				position: "relative",
				backgroundColor: OG_COLORS.ground,
				color: OG_COLORS.ink,
			}}
		>
			<OgMark
				size={44}
				color={OG_COLORS.accent}
				style={{ position: "absolute", top: 64, left: 72 }}
			/>

			<div
				style={{
					display: "flex",
					flexDirection: "column",
					alignItems: "center",
					marginTop: -12,
					fontFamily: OG_DISPLAY,
					fontWeight: 800,
					fontSize: HEADLINE,
					lineHeight: 1,
					letterSpacing: tracking(HEADLINE, -0.04),
				}}
			>
				<div style={line}>
					<span>{"Hi, I'm"}</span>
					<div
						style={{ display: "flex", marginLeft: tracking(HEADLINE, 0.26) }}
					>
						<OgPortraitPill src={portrait} fontSize={HEADLINE} />
					</div>
					<span>Robbie.</span>
					<OgStar
						size={64}
						color={OG_COLORS.accent}
						style={{ position: "absolute", top: -34, right: -58 }}
					/>
				</div>
				<div style={{ ...line, marginTop: 14 }}>
					<span>I design</span>
					<div
						style={{
							display: "flex",
							alignItems: "center",
							height: Math.round(HEADLINE * 1.1),
							marginLeft: tracking(HEADLINE, 0.2),
							paddingLeft: tracking(HEADLINE, 0.33),
							paddingRight: tracking(HEADLINE, 0.33),
							paddingTop: tracking(HEADLINE, 0.02),
							borderRadius: 999,
							backgroundColor: pill,
							color: readableOn(pill),
						}}
					>
						products
					</div>
				</div>
			</div>

			<div
				style={{
					display: "flex",
					marginTop: 44,
					fontFamily: OG_SANS,
					fontWeight: 500,
					fontSize: 32,
					letterSpacing: tracking(32, -0.01),
					color: OG_COLORS.inkMuted,
				}}
			>
				UX/UI and brand designer in Toronto
			</div>

			<div
				style={{
					display: "flex",
					position: "absolute",
					bottom: 60,
					fontFamily: OG_SANS,
					fontWeight: 600,
					fontSize: 20,
					letterSpacing: tracking(20, 0.01),
					color: OG_COLORS.inkFaint,
				}}
			>
				{OG_HOST}
			</div>
		</div>,
		{ ...size, fonts },
	);
}
