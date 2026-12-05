import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

/** Robbie's face in public/images/portrait.jpg, as fractions of its size. */
const PORTRAIT_SRC = "/images/portrait.jpg";
const FACE_X = 0.6075;
const FACE_Y = 0.35;

function publicPath(src: string) {
	return join(process.cwd(), "public", src.replace(/^\//, ""));
}

async function toPngDataUrl(image: ReturnType<typeof sharp>) {
	const png = await image.png({ compressionLevel: 9 }).toBuffer();
	return `data:image/png;base64,${png.toString("base64")}`;
}

/**
 * An image from public/ as a PNG data URL, resized to cover the given box.
 * Satori can't decode WebP, so every WebP passes through here first.
 */
export async function publicImageDataUrl(
	src: string,
	{
		width,
		height,
		position = "centre",
	}: { width: number; height: number; position?: string },
) {
	return toPngDataUrl(
		sharp(publicPath(src)).resize({ width, height, fit: "cover", position }),
	);
}

/**
 * A face-centred crop of the portrait for a box of the given size, the way
 * the site's portrait pill crops it: `zoom` is how many box heights tall the
 * whole photo is drawn.
 */
export async function portraitDataUrl({
	width,
	height,
	zoom,
}: {
	width: number;
	height: number;
	zoom: number;
}) {
	const image = sharp(publicPath(PORTRAIT_SRC));
	const meta = await image.metadata();
	const photoWidth = meta.width ?? 0;
	const photoHeight = meta.height ?? 0;
	const cropHeight = Math.round(photoHeight / zoom);
	const cropWidth = Math.min(
		photoWidth,
		Math.round(cropHeight * (width / height)),
	);
	const clamp = (value: number, max: number) =>
		Math.min(Math.max(0, Math.round(value)), max);
	const left = clamp(
		photoWidth * FACE_X - cropWidth / 2,
		photoWidth - cropWidth,
	);
	const top = clamp(
		photoHeight * FACE_Y - cropHeight / 2,
		photoHeight - cropHeight,
	);

	return toPngDataUrl(
		image
			.extract({ left, top, width: cropWidth, height: cropHeight })
			.resize({ width, height }),
	);
}

/**
 * One of the photos in lib/og/photos as a JPEG data URL. They are small
 * copies of photos from the gallery, kept here because the gallery itself
 * lives in Supabase and the cards are built without it.
 */
export async function ogPhotoDataUrl(file: string) {
	const jpeg = await readFile(join(process.cwd(), "lib", "og", "photos", file));
	return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}
