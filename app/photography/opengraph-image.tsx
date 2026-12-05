import { ImageResponse } from "next/og";
import {
	OG_COLORS,
	OG_CONTENT_TYPE,
	OG_SIZE,
	tracking,
} from "@/lib/og/constants";
import { loadOgFonts, OG_DISPLAY, OG_SANS } from "@/lib/og/fonts";
import { ogPhotoDataUrl } from "@/lib/og/images";
import { OgImg, OgMark } from "@/lib/og/parts";

export const runtime = "nodejs";
export const alt =
	"Off the clock: photography by Robbie Patterson, shot between flights, road trips and everyday detours.";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

const TITLE = 124;

/**
 * The stage fan's poses, back to front: tilt, offset as a share of the
 * print's width, and the photo in it. Left to right the fan reads
 * skatepark, street, court.
 */
const FAN = [
	{ rotate: -9, x: -0.52, photo: "skatepark.jpg" },
	{ rotate: -3, x: 0.52, photo: "court.jpg" },
	{ rotate: 4, x: 0, photo: "street.jpg" },
] as const;

const PRINT_WIDTH = 232;
const PRINT_PAD = Math.round(PRINT_WIDTH * 0.07);
const PRINT_CHIN = Math.round(PRINT_WIDTH * 0.26);
const FILM_WIDTH = PRINT_WIDTH - PRINT_PAD * 2;
const FILM_HEIGHT = Math.round((FILM_WIDTH * 5) / 4);
const PRINT_HEIGHT = PRINT_PAD + FILM_HEIGHT + PRINT_CHIN;

/** Where the middle print's centre sits. */
const FAN_X = 852;
const FAN_Y = 336;

/** The stage's camera sticker: ink body, cream lens, peach shutter. */
function Camera({ width }: { width: number }) {
	return (
		<svg
			width={width}
			height={Math.round((width * 92) / 120)}
			viewBox="0 0 120 92"
			xmlns="http://www.w3.org/2000/svg"
			aria-hidden="true"
		>
			<rect x="20" y="4" width="34" height="16" rx="6" fill="#141414" />
			<rect x="82" y="6" width="20" height="12" rx="5" fill="#ff7a59" />
			<rect x="4" y="14" width="112" height="74" rx="22" fill="#141414" />
			<rect x="14" y="26" width="18" height="10" rx="5" fill="#f0e2c6" />
			<circle cx="64" cy="51" r="27" fill="#f6f4ef" />
			<circle cx="64" cy="51" r="19" fill="#10b981" />
			<circle cx="64" cy="51" r="10" fill="#064e3b" />
			<circle cx="58" cy="45" r="4" fill="#f6f4ef" opacity="0.85" />
		</svg>
	);
}

/**
 * The photography share card: the stage's fan of instant prints, holding
 * three of Robbie's photos, with its camera sticker beside them.
 */
export default async function Image() {
	const [fonts, ...photos] = await Promise.all([
		loadOgFonts(),
		...FAN.map((print) => ogPhotoDataUrl(print.photo)),
	]);

	return new ImageResponse(
		<div
			style={{
				display: "flex",
				width: "100%",
				height: "100%",
				position: "relative",
				overflow: "hidden",
				backgroundColor: OG_COLORS.sand,
				color: OG_COLORS.ink,
			}}
		>
			<OgMark
				size={44}
				color={OG_COLORS.accent}
				style={{ position: "absolute", top: 64, left: 72 }}
			/>

			{FAN.map((print, index) => (
				<div
					key={print.rotate}
					style={{
						display: "flex",
						position: "absolute",
						left: Math.round(FAN_X - PRINT_WIDTH / 2 + print.x * PRINT_WIDTH),
						top: Math.round(FAN_Y - PRINT_HEIGHT / 2),
						width: PRINT_WIDTH,
						height: PRINT_HEIGHT,
						paddingTop: PRINT_PAD,
						paddingLeft: PRINT_PAD,
						paddingRight: PRINT_PAD,
						borderRadius: 8,
						backgroundColor: OG_COLORS.surface,
						boxShadow:
							"0 2px 6px rgba(20, 20, 20, 0.06), 0 26px 50px rgba(20, 20, 20, 0.16)",
						transform: `rotate(${print.rotate}deg)`,
					}}
				>
					<div
						style={{
							display: "flex",
							width: FILM_WIDTH,
							height: FILM_HEIGHT,
							borderRadius: 4,
							overflow: "hidden",
						}}
					>
						<OgImg
							src={photos[index]}
							width={FILM_WIDTH}
							height={FILM_HEIGHT}
						/>
					</div>
				</div>
			))}

			<div
				style={{
					display: "flex",
					position: "absolute",
					top: 72,
					right: 72,
					transform: "rotate(9deg)",
				}}
			>
				<Camera width={124} />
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
					width: 520,
				}}
			>
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						marginLeft: -5,
						fontFamily: OG_DISPLAY,
						fontWeight: 800,
						fontSize: TITLE,
						lineHeight: 0.92,
						letterSpacing: tracking(TITLE, -0.045),
					}}
				>
					<span>Off the</span>
					<span>clock.</span>
				</div>
				<div
					style={{
						display: "flex",
						marginTop: 30,
						maxWidth: 420,
						fontFamily: OG_SANS,
						fontWeight: 500,
						fontSize: 32,
						lineHeight: 1.2,
						letterSpacing: tracking(32, -0.015),
						color: OG_COLORS.inkSoft,
						textWrap: "balance",
					}}
				>
					Shot between flights, road trips and everyday detours.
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
				Photography by Robbie Patterson
			</div>
		</div>,
		{ ...size, fonts },
	);
}
