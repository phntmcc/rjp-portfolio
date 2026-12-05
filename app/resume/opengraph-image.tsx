import { ImageResponse } from "next/og";
import { getCaseStudyBySlug } from "@/content/case-studies";
import { resumeContent } from "@/content/resume";
import {
	OG_COLORS,
	OG_CONTENT_TYPE,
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
	"Resume of Robbie Patterson, UX/UI and brand designer in Toronto.";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

const NAME = 96;

/** Two hex colours mixed, `amount` of the first: the role card's soft wash. */
function mix(a: string, b: string, amount: number) {
	const channels = (hex: string) =>
		[1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
	const [ca, cb] = [channels(a), channels(b)];
	return `rgb(${ca.map((c, i) => Math.round(c * amount + (cb[i] ?? 0) * (1 - amount))).join(", ")})`;
}

/**
 * The resume's share card: the name with the portrait set into it, the
 * title, and the top of the first role card rising from the bottom edge.
 */
export default async function Image() {
	const [fonts, portrait] = await Promise.all([
		loadOgFonts(),
		portraitDataUrl({
			width: Math.round(NAME * 1.42) * 2,
			height: Math.round(NAME * 0.8) * 2,
			zoom: PORTRAIT_PILL_ZOOM,
		}),
	]);
	const { name } = resumeContent.header;
	const [first, ...rest] = name.split(" ");
	const role = resumeContent.experience[0];
	const pastel = getCaseStudyBySlug(role?.id ?? "")?.pastel ?? OG_COLORS.subtle;

	return new ImageResponse(
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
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
					alignItems: "center",
					position: "relative",
					marginTop: 100,
					fontFamily: OG_DISPLAY,
					fontWeight: 800,
					fontSize: NAME,
					lineHeight: 1,
					letterSpacing: tracking(NAME, -0.04),
				}}
			>
				<span>{first}</span>
				<div style={{ display: "flex", marginLeft: tracking(NAME, 0.24) }}>
					<OgPortraitPill src={portrait} fontSize={NAME} />
				</div>
				<span>{rest.join(" ")}</span>
				<OgStar
					size={50}
					color={OG_COLORS.peach}
					style={{ position: "absolute", top: -30, right: -50 }}
				/>
				<OgMark
					size={54}
					color={OG_COLORS.accent}
					style={{
						position: "absolute",
						bottom: -14,
						left: -64,
						transform: "rotate(-12deg)",
					}}
				/>
			</div>

			<div
				style={{
					display: "flex",
					marginTop: 22,
					fontFamily: OG_DISPLAY,
					fontWeight: 700,
					fontSize: 38,
					letterSpacing: tracking(38, -0.025),
				}}
			>
				UX/UI and brand designer
			</div>

			{role ? (
				<div
					style={{
						display: "flex",
						position: "absolute",
						top: 340,
						left: 72,
						right: 72,
						height: 400,
						padding: "48px 56px",
						borderRadius: 44,
						backgroundColor: mix(pastel, OG_COLORS.ground, 0.55),
					}}
				>
					<div
						style={{
							display: "flex",
							flexDirection: "column",
							width: 250,
							fontFamily: OG_DISPLAY,
							fontWeight: 700,
							fontSize: 30,
							lineHeight: 1.08,
							letterSpacing: tracking(30, -0.03),
						}}
					>
						<span>{role.start} –</span>
						<span>{role.end}</span>
					</div>
					<div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
						<div
							style={{
								display: "flex",
								fontFamily: OG_DISPLAY,
								fontWeight: 800,
								fontSize: 52,
								lineHeight: 1,
								letterSpacing: tracking(52, -0.04),
							}}
						>
							{role.company}
						</div>
						<div
							style={{
								display: "flex",
								marginTop: 10,
								fontFamily: OG_SANS,
								fontWeight: 500,
								fontSize: 26,
								color: "rgba(20, 20, 20, 0.84)",
							}}
						>
							{role.role}
						</div>
						{role.highlights.slice(0, 2).map((point) => (
							<div
								key={point}
								style={{
									display: "flex",
									alignItems: "flex-start",
									marginTop: 18,
									fontFamily: OG_SANS,
									fontWeight: 500,
									fontSize: 22,
									lineHeight: 1.5,
									color: OG_COLORS.inkSoft,
								}}
							>
								<div
									style={{
										display: "flex",
										flexShrink: 0,
										width: 8,
										height: 8,
										marginTop: 13,
										marginRight: 18,
										borderRadius: 999,
										backgroundColor: mix(pastel, OG_COLORS.ink, 0.25),
									}}
								/>
								<span>{point}</span>
							</div>
						))}
					</div>
				</div>
			) : null}
		</div>,
		{ ...size, fonts },
	);
}
