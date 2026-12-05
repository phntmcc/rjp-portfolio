type TextRollProps = {
	children: string;
	className?: string;
};

/**
 * Hover detail: the label slides up and an identical copy rises in from below.
 * Triggered by the nearest `.roll-trigger` ancestor (hover or focus-visible).
 */
export function TextRoll({ children, className }: TextRollProps) {
	return (
		<span className={`text-roll ${className ?? ""}`}>
			<span>{children}</span>
			<span aria-hidden>{children}</span>
		</span>
	);
}
