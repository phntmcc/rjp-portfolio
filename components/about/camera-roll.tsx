"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { TextRoll } from "@/components/ui/text-roll";
import { aboutContent } from "@/content/about";
import { ArrowRight } from "./arrow-right";

const { label, body, link, frames, extra } = aboutContent.camera;
const TOTAL = frames.length;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The places, through a viewfinder. The shutter (click it, or Space while
 * it's focused) flashes the frame white and the next place develops in like
 * a print. The stamps under it jump straight to a place.
 */
export function CameraRoll() {
	const [index, setIndex] = useState(0);
	// Counts shots, so the flash and the develop replay on every one.
	const [shot, setShot] = useState(0);
	const [said, setSaid] = useState("");
	const frame = frames[index];
	const next = frames[(index + 1) % TOTAL];

	const show = (target: number) => {
		const place = frames[target];
		setIndex(target);
		setShot((count) => count + 1);
		setSaid(
			`Frame ${pad(target + 1)} of ${pad(TOTAL)}. ${place.place}: ${place.caption}`,
		);
	};

	return (
		<section aria-labelledby="ab-camera-title" className="ab-sub ab-camera">
			<div className="ab-sub-text">
				<Reveal as="h3" id="ab-camera-title" className="ab-kicker font-mono">
					{label}
				</Reveal>
				<Reveal as="p" delay={0.06} className="ab-copy">
					{body}
				</Reveal>
				<Reveal delay={0.1} className="ab-sub-more">
					<Link href={link.href} className="pg-btn roll-trigger">
						<TextRoll>{link.label}</TextRoll>
						<ArrowRight />
					</Link>
				</Reveal>
			</div>

			<Reveal className="ab-finder-wrap">
				<figure className="ab-finder">
					<div className="ab-finder-frame">
						<div
							key={`photo-${shot}`}
							className="ab-finder-photo"
							data-develop={shot > 0 ? "" : undefined}
						>
							<Image
								src={frame.photo.src}
								alt={frame.photo.alt}
								width={frame.photo.width}
								height={frame.photo.height}
								sizes="(min-width: 1800px) 620px, (min-width: 1024px) 36vw, 92vw"
								className="block h-full w-full object-cover"
							/>
						</div>
						{/* The next place, loaded early so it's ready to develop. */}
						<div aria-hidden className="ab-finder-next">
							<Image
								src={next.photo.src}
								alt=""
								width={next.photo.width}
								height={next.photo.height}
								sizes="(min-width: 1800px) 620px, (min-width: 1024px) 36vw, 92vw"
								className="block h-full w-full object-cover"
							/>
						</div>
						<span aria-hidden className="ab-finder-corners" />
						<span className="ab-finder-stamp font-mono">{frame.place}</span>
						<span className="ab-finder-count font-mono tabular">
							Frame {pad(index + 1)} / {pad(TOTAL)}
						</span>
						{shot > 0 ? (
							<span
								key={`flash-${shot}`}
								aria-hidden
								className="ab-finder-flash"
							/>
						) : null}
					</div>
					<figcaption className="ab-finder-bar">
						<span className="ab-finder-caption">{frame.caption}</span>
						<button
							type="button"
							className="ab-shutter"
							onClick={() => show((index + 1) % TOTAL)}
						>
							<span className="sr-only">Take the next photo</span>
						</button>
					</figcaption>
				</figure>
			</Reveal>

			<ul className="ab-stamps" aria-label="Places">
				{frames.map((place, target) => (
					<li key={place.id}>
						<button
							type="button"
							className="ab-stamp font-mono"
							aria-pressed={target === index}
							onClick={() => show(target)}
						>
							{place.place}
						</button>
					</li>
				))}
				<li>
					<span className="ab-stamp ab-stamp-plain font-mono">{extra}</span>
				</li>
			</ul>

			<p aria-live="polite" className="sr-only">
				{said}
			</p>
		</section>
	);
}
