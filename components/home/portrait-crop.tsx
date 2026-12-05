import Image from "next/image";

const PORTRAIT_SRC = "/images/portrait.jpg";
const PORTRAIT_RATIO = 2000 / 1333;
/** Robbie's face in the portrait, as fractions of its width and height. */
const FACE_X = 0.6075;
const FACE_Y = 0.35;

type PortraitCropProps = {
	/** Width / height of the box the crop fills. */
	aspect: number;
	/** How many box-heights tall the full photo is drawn; higher is tighter. */
	zoom: number;
	sizes: string;
	/** In the first viewport: load straight away. */
	eager?: boolean;
};

const clamp = (value: number, min: number, max: number) =>
	Math.min(max, Math.max(min, value));

/**
 * A tight, face-centred crop of the portrait that fills its (positioned,
 * overflow-hidden) parent. Decorative: the alt is empty.
 */
export function PortraitCrop({
	aspect,
	zoom,
	sizes,
	eager = false,
}: PortraitCropProps) {
	const height = zoom * 100;
	const width = ((zoom * PORTRAIT_RATIO) / aspect) * 100;
	const left = clamp(50 - FACE_X * width, 100 - width, 0);
	const top = clamp(50 - FACE_Y * height, 100 - height, 0);

	return (
		<span
			aria-hidden
			className="absolute block"
			style={{
				width: `${width}%`,
				height: `${height}%`,
				left: `${left}%`,
				top: `${top}%`,
			}}
		>
			<Image
				src={PORTRAIT_SRC}
				alt=""
				fill
				sizes={sizes}
				loading={eager ? "eager" : undefined}
				className="object-cover"
			/>
		</span>
	);
}
