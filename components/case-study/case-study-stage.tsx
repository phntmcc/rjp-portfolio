"use client";

import Image from "next/image";
import { type CSSProperties, useEffect, useRef } from "react";
import { Throwable } from "@/components/motion/throwable";
import { FlourishSticker } from "@/components/work/work-flourishes";
import { BrowserShot, PhoneShot } from "@/components/work/work-shots";
import type {
	CaseStudy,
	CaseStudyStagePiece,
} from "@/content/case-studies/types";

/** How far the pieces lean away from the cursor, at depth 1. */
const LEAN = 16;
const LEAN_QUERY =
	"(hover: hover) and (pointer: fine) and (min-width: 768px) and (prefers-reduced-motion: no-preference)";

/** The stage's optical centre, which the collage assembles out from. */
const CENTRE_X = 50;
const CENTRE_Y = 42;
/** How far (px) a piece starts towards the centre, at most. */
const GATHER = 26;

type CaseStudyStageProps = {
	caseStudy: CaseStudy;
	/** A fresh load (no morph): the panel and cover make their own entrance. */
	animate: boolean;
};

type Entrance = { rank: number; fx: number; fy: number };

/**
 * Entrance order and starting offset for each piece at one layout: inner
 * pieces arrive first, and each starts a little in towards the centre, so the
 * collage seems to open out from the title.
 */
function entrances(
	points: readonly ({ x: number; y: number } | undefined)[],
): (Entrance | undefined)[] {
	const distances = points.map((point) =>
		point ? Math.hypot(point.x - CENTRE_X, (point.y - CENTRE_Y) * 0.8) : 0,
	);
	const ranked = points
		.map((point, index) => ({ point, index }))
		.filter(({ point }) => point)
		.sort((a, b) => distances[a.index] - distances[b.index]);
	const result: (Entrance | undefined)[] = points.map(() => undefined);
	ranked.forEach(({ point, index }, rank) => {
		if (!point) return;
		const dx = CENTRE_X - point.x;
		const dy = CENTRE_Y - point.y;
		const length = Math.hypot(dx, dy) || 1;
		result[index] = {
			rank,
			fx: Math.round((dx / length) * GATHER),
			// Every piece also lifts a touch as it lands.
			fy: Math.round((dy / length) * GATHER * 0.6 + 14),
		};
	});
	return result;
}

function StagePiece({
	piece,
	index,
	desktop,
	mobile,
}: {
	piece: CaseStudyStagePiece;
	index: number;
	desktop: Entrance | undefined;
	mobile: Entrance | undefined;
}) {
	const style = {
		"--x": `${piece.x}%`,
		"--y": `${piece.y}%`,
		"--w": piece.width,
		"--mx": piece.mobile ? `${piece.mobile.x}%` : undefined,
		"--my": piece.mobile ? `${piece.mobile.y}%` : undefined,
		"--mw": piece.mobile?.width,
		"--depth": piece.depth,
		"--i": index,
		"--dur": `${11 + ((index * 2.3) % 7)}s`,
		"--delay": `${-index * 1.7}s`,
		"--tilt": `${piece.tilt}deg`,
		// Each settles into its tilt from a few degrees the other way.
		"--spin": `${index % 2 ? 7 : -7}deg`,
		"--rank-d": desktop?.rank,
		"--fx-d": desktop ? `${desktop.fx}px` : undefined,
		"--fy-d": desktop ? `${desktop.fy}px` : undefined,
		"--rank-m": mobile?.rank,
		"--fx-m": mobile ? `${mobile.fx}px` : undefined,
		"--fy-m": mobile ? `${mobile.fy}px` : undefined,
	} as CSSProperties;

	return (
		<span
			className="cs-piece"
			data-kind={piece.kind}
			data-mobile={piece.mobile ? "" : undefined}
			style={style}
		>
			<Throwable className="cs-throw" boundsSelector=".cs-stage">
				<span className="cs-drift">
					<span
						className="cs-piece-body"
						style={{ rotate: `${piece.tilt}deg` }}
					>
						{piece.kind === "sticker" ? (
							<span className="cs-sticker">
								<FlourishSticker id={piece.sticker} />
							</span>
						) : (
							<span className={`cs-shot cs-shot-${piece.kind}`}>
								<Image
									src={piece.image.src}
									alt=""
									width={piece.image.width}
									height={piece.image.height}
									sizes="(min-width: 768px) 16vw, 30vw"
									// Pieces without a phone placement are hidden there;
									// lazy keeps phones from fetching them.
									loading={piece.mobile ? "eager" : "lazy"}
									draggable={false}
									className="block h-auto w-full"
								/>
							</span>
						)}
					</span>
				</span>
			</Throwable>
		</span>
	);
}

/**
 * The opening stage: an edge-to-edge panel in the project's pastel, cut by a
 * wide dome of page colour at the bottom, with the client, a giant title and
 * the tagline centred, a collage of the work floating around them, and the
 * home card's image rising out of the dome. The panel and the image share
 * view-transition names with the home card, so the card opens into it; the
 * rest assembles once it lands (the entrance lives in CSS, see "The entrance"
 * in globals.css).
 */
export function CaseStudyStage({ caseStudy, animate }: CaseStudyStageProps) {
	const stageRef = useRef<HTMLElement>(null);
	const domeRef = useRef<HTMLDivElement>(null);
	const { card, stage, slug } = caseStudy;
	const words = card.title.split(" ");
	const desktopEntrances = entrances(stage.pieces);
	const mobileEntrances = entrances(stage.pieces.map((piece) => piece.mobile));

	// The pieces lean away from the cursor, scaled by depth (eased each frame,
	// transform only). Held or travelling pieces sit it out.
	useEffect(() => {
		const root = stageRef.current;
		if (!root || !window.matchMedia(LEAN_QUERY).matches) return;
		const pieces = Array.from(root.querySelectorAll<HTMLElement>(".cs-piece"));
		const state = pieces.map(() => ({ x: 0, y: 0 }));
		const depths = pieces.map(
			(piece) =>
				Number.parseFloat(piece.style.getPropertyValue("--depth")) || 0,
		);
		let frame = 0;
		let targetX = 0;
		let targetY = 0;

		const tick = () => {
			let busy = false;
			pieces.forEach((piece, index) => {
				if (piece.querySelector("[data-throw-active]")) return;
				const s = state[index];
				const tx = targetX * depths[index];
				const ty = targetY * depths[index];
				s.x += (tx - s.x) * 0.08;
				s.y += (ty - s.y) * 0.08;
				piece.style.setProperty("--px", `${s.x.toFixed(2)}px`);
				piece.style.setProperty("--py", `${s.y.toFixed(2)}px`);
				if (Math.abs(tx - s.x) > 0.05 || Math.abs(ty - s.y) > 0.05) busy = true;
			});
			frame = busy ? requestAnimationFrame(tick) : 0;
		};
		const onMove = (event: PointerEvent) => {
			if (event.pointerType !== "mouse") return;
			const rect = root.getBoundingClientRect();
			if (event.clientY > rect.bottom) return;
			const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
			const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
			targetX = -Math.max(-1, Math.min(1, nx)) * LEAN;
			targetY = -Math.max(-1, Math.min(1, ny)) * LEAN;
			if (!frame) frame = requestAnimationFrame(tick);
		};
		const onLeave = () => {
			targetX = 0;
			targetY = 0;
			if (!frame) frame = requestAnimationFrame(tick);
		};
		root.addEventListener("pointermove", onMove);
		root.addEventListener("pointerleave", onLeave);
		return () => {
			cancelAnimationFrame(frame);
			root.removeEventListener("pointermove", onMove);
			root.removeEventListener("pointerleave", onLeave);
		};
	}, []);

	// The dome rises a little over the first ~30% of the stage's scroll, so
	// the page swallows the stage.
	useEffect(() => {
		const root = stageRef.current;
		const dome = domeRef.current;
		if (!root || !dome) return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		let frame = 0;
		let height = root.offsetHeight;
		const update = () => {
			frame = 0;
			const progress = Math.min(
				1,
				Math.max(0, window.scrollY / (height * 0.3)),
			);
			const rise = Math.min(72, window.innerHeight * 0.08) * progress;
			dome.style.translate = `0 ${(-rise).toFixed(2)}px`;
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		const onResize = () => {
			height = root.offsetHeight;
			onScroll();
		};
		update();
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onResize);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onResize);
		};
	}, []);

	return (
		<section
			ref={stageRef}
			aria-labelledby="cs-title"
			className="cs-stage"
			data-media={card.media}
			data-animate={animate ? "" : undefined}
		>
			<div
				aria-hidden
				className="cs-stage-ground"
				style={
					{
						viewTransitionName: `stage-${slug}`,
						viewTransitionClass: "stage",
					} as CSSProperties
				}
			/>
			<div
				className="cs-stage-anchor"
				style={
					{
						viewTransitionName: `cover-${slug}`,
						viewTransitionClass: "cover",
					} as CSSProperties
				}
			>
				{card.media === "phone" ? (
					<PhoneShot image={card.image} eager />
				) : (
					<BrowserShot image={card.image} eager />
				)}
			</div>
			<div ref={domeRef} aria-hidden className="cs-stage-dome" />

			<div
				className="cs-stage-copy"
				style={{ "--words": words.length } as CSSProperties}
			>
				<p className="cs-stage-client">{card.client}</p>
				<h1 id="cs-title" className="cs-stage-title font-display">
					<span className="sr-only">{caseStudy.name}</span>
					<span aria-hidden>
						{words.map((word, index) => (
							<span key={word}>
								<span className="cs-word">
									<span
										className="cs-word-inner"
										style={{ "--i": index } as CSSProperties}
									>
										{word}
									</span>
								</span>
								{index < words.length - 1 ? " " : null}
							</span>
						))}
					</span>
				</h1>
				<p className="cs-stage-tagline">{caseStudy.tagline}</p>
			</div>

			<div aria-hidden className="cs-stage-pieces">
				{stage.pieces.map((piece, index) => (
					<StagePiece
						key={piece.id}
						piece={piece}
						index={index}
						desktop={desktopEntrances[index]}
						mobile={mobileEntrances[index]}
					/>
				))}
			</div>
		</section>
	);
}
