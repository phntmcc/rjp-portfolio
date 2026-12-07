import { ImageResponse } from "next/og";
import { ABOUT_PASTEL, ABOUT_RED, aboutContent } from "@/content/about";
import {
	OG_COLORS,
	OG_CONTENT_TYPE,
	OG_SIZE,
	tracking,
} from "@/lib/og/constants";
import { loadOgFonts, OG_DISPLAY, OG_SANS } from "@/lib/og/fonts";
import { portraitDataUrl } from "@/lib/og/images";
import { OgImg, OgMark, OgStar } from "@/lib/og/parts";

export const runtime = "nodejs";
export const alt =
	"I'm Robbie. The About page of Robbie Patterson, with his portrait as a taped print.";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

const HEADLINE = 92;
const PRINT_W = 330;
const PRINT_PHOTO_H = 400;

/**
 * The About share card: the headline on the left, and the portrait as a
 * taped print on a pastel panel to the right.
 */
export default async function Image() {
	const { hello } = aboutContent;
	const [fonts, print] = await Promise.all([
		loadOgFonts(),
		portraitDataUrl({
			width: (PRINT_W - 28) * 2,
			height: PRINT_PHOTO_H * 2,
			zoom: 1.1,
		}),
	]);

	return new ImageResponse(
		<div
			style={{
				display: "flex",
				width: "100%",
				height: "100%",
				position: "relative",
				overflow: "hidden",
				backgroundColor: OG_COLORS.ground,
				color: OG_COLORS.ink,
			}}
		>
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					justifyContent: "center",
					width: 680,
					paddingLeft: 80,
				}}
			>
				<OgMark
					size={52}
					color={OG_COLORS.accent}
					style={{ marginBottom: 36 }}
				/>
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						fontFamily: OG_DISPLAY,
						fontWeight: 800,
						fontSize: HEADLINE,
						lineHeight: 1,
						letterSpacing: tracking(HEADLINE, -0.04),
					}}
				>
					<span>{hello.title}</span>
				</div>
				<div
					style={{
						display: "flex",
						marginTop: 28,
						maxWidth: 580,
						fontFamily: OG_SANS,
						fontWeight: 500,
						fontSize: 26,
						lineHeight: 1.45,
						color: OG_COLORS.inkMuted,
					}}
				>
					{hello.lead}
				</div>
			</div>

			<div
				style={{
					display: "flex",
					position: "absolute",
					top: 40,
					right: 40,
					bottom: 40,
					width: 440,
					alignItems: "center",
					justifyContent: "center",
					borderRadius: 44,
					backgroundColor: ABOUT_PASTEL,
				}}
			>
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						position: "relative",
						width: PRINT_W,
						padding: "14px 14px 0",
						borderRadius: 6,
						backgroundColor: OG_COLORS.surface,
						boxShadow: "0 30px 60px -30px rgba(20, 20, 20, 0.45)",
						transform: "rotate(-4deg)",
					}}
				>
					<div style={{ display: "flex", overflow: "hidden", borderRadius: 2 }}>
						<OgImg src={print} width={PRINT_W - 28} height={PRINT_PHOTO_H} />
					</div>
					<div style={{ display: "flex", height: 52 }} />
					<div
						style={{
							display: "flex",
							position: "absolute",
							top: -14,
							left: 100,
							width: 130,
							height: 28,
							borderRadius: 2,
							backgroundColor: "rgba(255, 255, 255, 0.72)",
							transform: "rotate(3deg)",
						}}
					/>
				</div>
				<OgStar
					size={56}
					color={ABOUT_RED}
					style={{ position: "absolute", top: 34, right: 38 }}
				/>
			</div>
		</div>,
		{ ...size, fonts },
	);
}
