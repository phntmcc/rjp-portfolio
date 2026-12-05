import { PortraitCrop } from "@/components/home/portrait-crop";

/** Inline rounded portrait set into the headline; pops in, tilts on hover. */
export function PortraitPill() {
	return (
		<span aria-hidden className="portrait-pill">
			<span className="portrait-pill-inner bg-emerald-deep">
				<PortraitCrop
					aspect={1.42 / 0.8}
					zoom={3.1}
					sizes="(min-width: 768px) 520px, 200px"
					eager
				/>
			</span>
		</span>
	);
}
