import Image from "next/image";
import type { CSSProperties } from "react";
import { StarGlyph } from "@/components/home/star-glyph";
import { TorontoTime } from "@/components/home/toronto-time";
import { Throwable } from "@/components/motion/throwable";
import { ABOUT_RED, aboutContent } from "@/content/about";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * Hello: the name in giant type, who I am in two short paragraphs, and the
 * portrait as a taped print that develops in, with the time in Toronto.
 */
export function AboutHero() {
	const { title, lead, body, time, photo } = aboutContent.hello;
	const words = title.split(" ");

	return (
		<header className="ab-hero">
			<div className="ab-hero-text">
				<h1 className="ab-hero-title font-display">
					<span className="sr-only">{title}</span>
					<span aria-hidden className="ab-hero-line">
						{words.map((word, index) => (
							<span key={word}>
								{index > 0 ? " " : null}
								<span className="hero-word" style={step(index)}>
									{word}
								</span>
							</span>
						))}
						<span className="ab-hero-star">
							<Throwable className="size-full">
								<StarGlyph
									className="ab-deco-glyph size-full"
									color={ABOUT_RED}
								/>
							</Throwable>
						</span>
					</span>
				</h1>
				<p className="ab-hero-lead font-display enter-soft" style={step(2)}>
					{lead}
				</p>
				{body.map((paragraph, index) => (
					<p
						key={paragraph}
						className="ab-hero-copy enter-soft"
						style={step(3 + index)}
					>
						{paragraph}
					</p>
				))}
			</div>
			<figure className="ab-print">
				<span aria-hidden className="ab-print-tape" />
				<div className="ab-print-photo">
					<Image
						src={photo.src}
						alt={photo.alt}
						width={photo.width}
						height={photo.height}
						sizes="(min-width: 1800px) 440px, (min-width: 1024px) 26vw, 280px"
						preload
						className="block h-full w-full object-cover"
					/>
				</div>
				<figcaption className="ab-print-caption font-mono">
					<TorontoTime prefix={time.prefix} suffix={time.suffix} />
				</figcaption>
			</figure>
		</header>
	);
}
