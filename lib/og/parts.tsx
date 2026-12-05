import { type CSSProperties, createElement, type ReactElement } from "react";
import { BRAND_MARK_PATHS } from "@/lib/brand-mark";
import { OG_COLORS } from "@/lib/og/constants";

/** The RP mark, drawn inline so satori can paint it in any colour. */
export function OgMark({
	size,
	color,
	style,
}: {
	size: number;
	color: string;
	style?: CSSProperties;
}) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			aria-hidden="true"
			style={style}
		>
			{BRAND_MARK_PATHS.map((d) => (
				<path key={d} d={d} fill={color} />
			))}
		</svg>
	);
}

/** The hero's four-point star. */
export function OgStar({
	size,
	color,
	style,
}: {
	size: number;
	color: string;
	style?: CSSProperties;
}) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			xmlns="http://www.w3.org/2000/svg"
			aria-hidden="true"
			style={style}
		>
			<path
				d="M12 1.5c.55 5.1 3.9 9.2 9.6 10.5-5.7 1.3-9.05 5.4-9.6 10.5-.55-5.1-3.9-9.2-9.6-10.5C8.1 10.7 11.45 6.6 12 1.5Z"
				fill={color}
			/>
		</svg>
	);
}

/**
 * A plain img for satori, which draws only real img elements (next/image
 * would never reach it). Made with createElement, as the image lint rules
 * are written for pages, not for share cards.
 */
export function OgImg({
	src,
	width,
	height,
}: {
	src: string;
	width: number;
	height: number;
}) {
	return createElement("img", { src, alt: "", width, height });
}

/** How tightly the portrait pill crops the photo, as on the site. */
export const PORTRAIT_PILL_ZOOM = 3.1;

/**
 * The portrait set into a headline as a tilted pill, sized to the line's
 * font size, as in the home and resume heroes.
 */
export function OgPortraitPill({
	src,
	fontSize,
}: {
	src: string;
	fontSize: number;
}): ReactElement {
	const width = Math.round(fontSize * 1.42);
	const height = Math.round(fontSize * 0.8);
	return (
		<div
			style={{
				display: "flex",
				width,
				height,
				marginLeft: Math.round(fontSize * 0.04),
				marginRight: Math.round(fontSize * 0.2),
				borderRadius: 999,
				overflow: "hidden",
				backgroundColor: OG_COLORS.emeraldDeep,
				transform: "rotate(-4deg)",
			}}
		>
			<OgImg src={src} width={width} height={height} />
		</div>
	);
}
