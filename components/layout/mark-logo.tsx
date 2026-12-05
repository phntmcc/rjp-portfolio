import type { CSSProperties } from "react";
import { BRAND_MARK_PATHS } from "@/lib/brand-mark";

type MarkLogoProps = {
	className?: string;
	/** Fill colour; defaults to the site accent (recoloured per case study). */
	color?: string;
	style?: CSSProperties;
};

export function MarkLogo({ className, color, style }: MarkLogoProps) {
	return (
		<svg
			className={`text-accent transition-colors duration-500 ease-quint ${className ?? ""}`.trim()}
			style={color ? { color, ...style } : style}
			width="24"
			height="24"
			viewBox="0 0 24 24"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			aria-hidden
		>
			<title>RP mark</title>
			{BRAND_MARK_PATHS.map((d) => (
				<path key={d} d={d} fill="currentColor" />
			))}
		</svg>
	);
}
