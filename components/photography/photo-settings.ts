/** The shot's settings as self-describing values: "f/1.4", "1/4000s", "ISO 100". */
export function photoSettings({
	aperture,
	shutterSpeed,
	iso,
}: {
	aperture?: string | null;
	shutterSpeed?: string | null;
	iso?: string | null;
}) {
	const known = (value?: string | null) =>
		value?.trim() && value !== "N/A" ? value.trim() : null;
	const a = known(aperture);
	const s = known(shutterSpeed);
	const i = known(iso);
	return [
		a ? (a.toLowerCase().startsWith("f") ? a : `f/${a}`) : null,
		s ? (/s$/i.test(s) ? s : `${s}s`) : null,
		i ? (/^iso/i.test(i) ? i : `ISO ${i}`) : null,
	].filter((value): value is string => Boolean(value));
}

/** Film-edge frame number: 1 becomes "01". */
export function frameNumber(index: number) {
	return String(index + 1).padStart(2, "0");
}
