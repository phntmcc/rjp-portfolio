/** A four-point star with softly pinched sides. */
export function StarGlyph({
	className,
	color,
}: {
	className?: string;
	color?: string;
}) {
	return (
		<svg
			viewBox="0 0 24 24"
			aria-hidden
			className={className}
			style={color ? { color } : undefined}
		>
			<title>Star</title>
			<path
				d="M12 1.5c.55 5.1 3.9 9.2 9.6 10.5-5.7 1.3-9.05 5.4-9.6 10.5-.55-5.1-3.9-9.2-9.6-10.5C8.1 10.7 11.45 6.6 12 1.5Z"
				fill="currentColor"
			/>
		</svg>
	);
}
