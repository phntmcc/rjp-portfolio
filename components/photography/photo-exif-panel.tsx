type PhotoExifPanelProps = {
	iso?: string | null;
	aperture?: string | null;
	shutterSpeed?: string | null;
	className?: string;
	/**
	 * `compact` is the original 10px mono readout used on the photography board;
	 * `comfortable` is the 13px tabular sans used on the redesigned pages.
	 */
	variant?: "compact" | "comfortable";
};

const VARIANT_STYLES = {
	compact: {
		label: "font-mono text-[10px] leading-none text-[#a3a3a3]",
		value: "font-mono text-[10px] leading-none text-[#d4d4d4]",
		panel: "gap-3 rounded-lg p-2",
		gap: "gap-3",
	},
	comfortable: {
		label: "text-[13px] leading-none text-white/60",
		value: "tabular text-[13px] leading-none text-white/90",
		panel: "gap-3.5 rounded-xl px-3 py-2.5 backdrop-blur-md",
		gap: "gap-3.5",
	},
} as const;

function ExifColumn({
	label,
	value,
	variant,
}: {
	label: string;
	value: string;
	variant: "compact" | "comfortable";
}) {
	const styles = VARIANT_STYLES[variant];
	return (
		<div
			className={`flex min-w-0 flex-col ${variant === "compact" ? "gap-0.5" : "gap-1.5"}`}
		>
			<span className={styles.label}>{label}</span>
			<span className={styles.value}>{value}</span>
		</div>
	);
}

export function PhotoExifPanel({
	iso,
	aperture,
	shutterSpeed,
	className,
	variant = "compact",
}: PhotoExifPanelProps) {
	const metrics = [
		{ label: "ISO", value: iso },
		{ label: variant === "compact" ? "AP" : "Aperture", value: aperture },
		{ label: variant === "compact" ? "SS" : "Shutter", value: shutterSpeed },
	].filter((item): item is { label: string; value: string } =>
		Boolean(item.value && (variant === "compact" || item.value !== "N/A")),
	);

	if (metrics.length === 0) return null;

	const styles = VARIANT_STYLES[variant];

	return (
		<div
			className={`flex w-fit max-w-full items-center border border-[rgba(255,255,255,0.08)] bg-[rgba(0,0,0,0.5)] ${styles.panel} ${className ?? ""}`}
		>
			{metrics.map((item, index) => (
				<div key={item.label} className={`flex items-stretch ${styles.gap}`}>
					<ExifColumn label={item.label} value={item.value} variant={variant} />
					{index < metrics.length - 1 ? (
						<div
							aria-hidden
							className="w-px shrink-0 self-stretch bg-[rgba(255,255,255,0.08)]"
						/>
					) : null}
				</div>
			))}
		</div>
	);
}
