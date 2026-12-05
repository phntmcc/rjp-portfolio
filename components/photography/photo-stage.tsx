"use client";

import Image from "next/image";
import {
	type CSSProperties,
	type MouseEvent,
	type PointerEvent,
	type ReactNode,
	useLayoutEffect,
	useRef,
} from "react";
import { Throwable } from "@/components/motion/throwable";
import { isViewTransitionActive } from "@/components/navigation/transition-routing";
import { FlourishSticker } from "@/components/work/work-flourishes";
import type { PhotographyPhoto } from "@/lib/photography";

type Piece = {
	id: string;
	/** Placement on the stage, in percent. */
	x: number;
	y: number;
	tilt: number;
	/** Shown under 768px too. */
	mobile?: { x: number; y: number };
};

const PRINTS: readonly Piece[] = [
	{ id: "print-a", x: 11, y: 36, tilt: -8 },
	{ id: "print-b", x: 89, y: 58, tilt: 7 },
];

const STICKERS: readonly (Piece & { body: "camera" | "sun" | "film" })[] = [
	{
		id: "camera",
		body: "camera",
		x: 84,
		y: 22,
		tilt: 9,
		mobile: { x: 84, y: 20 },
	},
	{ id: "sun", body: "sun", x: 14, y: 72, tilt: 0, mobile: { x: 11, y: 47 } },
	{ id: "film", body: "film", x: 19, y: 14, tilt: -9 },
];

/** The home card's fan of prints (same poses and classes as PhotoFan). */
const FAN = [
	{ rotate: -9, x: -52 },
	{ rotate: 4, x: 0 },
	{ rotate: -3, x: 52 },
] as const;

/**
 * The fan, loaded eagerly: here it's above the fold and usually the
 * largest paint, unlike on the home card.
 */
function StageFan({ photos }: { photos: readonly PhotographyPhoto[] }) {
	return (
		<span className="work-shot-fan">
			{photos.slice(0, 3).map((photo, index) => {
				const pose = FAN[index] ?? FAN[1];
				return (
					<span
						key={photo.id}
						className="work-print"
						style={
							{
								"--x": `${pose.x}%`,
								"--r": `${pose.rotate}deg`,
								zIndex: index === 1 ? 2 : 1,
							} as CSSProperties
						}
					>
						<span className="relative block aspect-[4/5] w-full overflow-hidden rounded-[6px] bg-surface">
							<Image
								src={photo.thumbUrl}
								alt=""
								fill
								sizes="(min-width: 1800px) 380px, (min-width: 768px) 22vw, 37vw"
								preload={index === 1}
								loading="eager"
								draggable={false}
								className="object-cover"
							/>
						</span>
					</span>
				);
			})}
		</span>
	);
}

/** Under this much travel (px) a press on the camera counts as a click. */
const CLICK_SLOP = 4;

/** A chunky little camera: ink body, cream lens, peach shutter. */
function CameraSticker() {
	return (
		<svg viewBox="0 0 120 92" className="ph-camera" aria-hidden>
			<title>Camera</title>
			<rect x="20" y="4" width="34" height="16" rx="6" fill="#141414" />
			<rect x="82" y="6" width="20" height="12" rx="5" fill="#ff7a59" />
			<rect x="4" y="14" width="112" height="74" rx="22" fill="#141414" />
			<rect x="14" y="26" width="18" height="10" rx="5" fill="#f0e2c6" />
			<circle cx="64" cy="51" r="27" fill="#f6f4ef" />
			<circle cx="64" cy="51" r="19" fill="#10b981" />
			<circle cx="64" cy="51" r="10" fill="#064e3b" />
			<circle cx="58" cy="45" r="4" fill="#f6f4ef" opacity="0.85" />
		</svg>
	);
}

function StagePiece({
	piece,
	index,
	className,
	onPointerDown,
	onClick,
	children,
}: {
	piece: Piece;
	index: number;
	className?: string;
	/* The throwable captures the pointer, so a click lands on its wrapper,
	   not on anything inside it. */
	onPointerDown?: (event: PointerEvent) => void;
	onClick?: (event: MouseEvent) => void;
	children: ReactNode;
}) {
	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: a decorative easter egg inside an aria-hidden layer.
		// biome-ignore lint/a11y/useKeyWithClickEvents: decorative only, nothing to reach by keyboard.
		<span
			onPointerDown={onPointerDown}
			onClick={onClick}
			className={`ph-piece ${className ?? ""}`}
			data-mobile={piece.mobile ? "" : undefined}
			style={
				{
					"--x": `${piece.x}%`,
					"--y": `${piece.y}%`,
					"--mx": piece.mobile ? `${piece.mobile.x}%` : undefined,
					"--my": piece.mobile ? `${piece.mobile.y}%` : undefined,
					"--i": index,
					"--dur": `${10 + ((index * 2.3) % 6)}s`,
					"--delay": `${-index * 1.9}s`,
				} as CSSProperties
			}
		>
			<Throwable boundsSelector=".ph-stage">
				<span className="ph-drift">
					<span
						className="ph-piece-body"
						style={{ rotate: `${piece.tilt}deg` }}
					>
						{children}
					</span>
				</span>
			</Throwable>
		</span>
	);
}

/**
 * The opening stage: an edge-to-edge panel in the home card's sand pastel,
 * cut by a wide dome of page colour, with a giant centred title, two prints
 * and three stickers to fling around, and the card's fanned prints rising out
 * of the dome. The panel and the fan share view-transition names with the
 * home card, so the card opens into this page. Clicking the camera (without
 * dragging it) fires a soft flash across the stage.
 */
export function PhotoStage({
	photos,
}: {
	photos: readonly PhotographyPhoto[];
}) {
	const stageRef = useRef<HTMLElement>(null);
	const pressRef = useRef<{ x: number; y: number } | null>(null);
	const prints = photos.slice(3, 3 + PRINTS.length);

	// Arriving by morph, the home card's panel and fan become this stage's,
	// so only the rest makes an entrance.
	useLayoutEffect(() => {
		if (isViewTransitionActive()) {
			stageRef.current?.removeAttribute("data-animate");
		}
	}, []);

	const onCameraDown = (event: PointerEvent) => {
		pressRef.current = { x: event.clientX, y: event.clientY };
	};

	const onCameraClick = (event: MouseEvent) => {
		const press = pressRef.current;
		pressRef.current = null;
		if (!press) return;
		if (
			Math.hypot(event.clientX - press.x, event.clientY - press.y) > CLICK_SLOP
		) {
			return;
		}
		const stage = stageRef.current;
		if (!stage) return;
		stage.removeAttribute("data-flash");
		// Restart the flash even on a rapid second click.
		void stage.offsetWidth;
		stage.setAttribute("data-flash", "");
	};

	return (
		<section
			ref={stageRef}
			aria-labelledby="ph-title"
			className="ph-stage"
			data-animate=""
			onAnimationEnd={(event) => {
				if (event.animationName === "ph-flash") {
					stageRef.current?.removeAttribute("data-flash");
				}
			}}
		>
			<div
				aria-hidden
				className="ph-stage-ground"
				style={
					{
						viewTransitionName: "stage-photography",
						viewTransitionClass: "stage",
					} as CSSProperties
				}
			/>
			{photos.length > 0 ? (
				<div
					aria-hidden
					className="ph-stage-anchor"
					style={
						{
							viewTransitionName: "cover-photography",
							viewTransitionClass: "cover",
						} as CSSProperties
					}
				>
					<StageFan photos={photos} />
				</div>
			) : null}
			<div aria-hidden className="ph-stage-dome" />

			<div className="ph-stage-copy">
				<h1 id="ph-title" className="ph-stage-title font-display">
					<span className="sr-only">Photography. Off the clock.</span>
					<span aria-hidden>
						{["Off", "the", "clock."].map((word, index) => (
							<span key={word}>
								<span
									className="hero-word"
									style={{ "--i": index + 1 } as CSSProperties}
								>
									{word}
								</span>
								{index < 2 ? " " : null}
							</span>
						))}
					</span>
				</h1>
				<p
					className="ph-stage-tagline enter-soft"
					style={{ "--i": 4 } as CSSProperties}
				>
					Shot between flights, road&nbsp;trips and everyday detours.
				</p>
			</div>

			<div aria-hidden className="ph-stage-pieces">
				{prints.map((photo, index) => (
					<StagePiece
						key={photo.id}
						piece={PRINTS[index]}
						index={index}
						className="ph-piece-print"
					>
						<span className="ph-print">
							<span className="ph-print-img">
								<Image
									src={photo.thumbUrl}
									alt=""
									fill
									sizes="(min-width: 768px) 14vw, 30vw"
									draggable={false}
									className="object-cover"
								/>
							</span>
						</span>
					</StagePiece>
				))}
				{STICKERS.map((sticker, index) => (
					<StagePiece
						key={sticker.id}
						piece={sticker}
						index={index + prints.length}
						className={`ph-piece-${sticker.body}`}
						onPointerDown={sticker.body === "camera" ? onCameraDown : undefined}
						onClick={sticker.body === "camera" ? onCameraClick : undefined}
					>
						{sticker.body === "camera" ? (
							<CameraSticker />
						) : (
							<FlourishSticker id={sticker.body} />
						)}
					</StagePiece>
				))}
			</div>
			<div aria-hidden className="ph-stage-flash" />
		</section>
	);
}
