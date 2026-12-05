import type { CSSProperties } from "react";
import { PortraitPill } from "@/components/home/portrait-pill";
import { SayHiButton } from "@/components/home/say-hi-button";
import { StarGlyph } from "@/components/home/star-glyph";
import { MarkLogo } from "@/components/layout/mark-logo";
import { Throwable } from "@/components/motion/throwable";
import { TextRoll } from "@/components/ui/text-roll";
import { contact, resumePdfHref } from "@/content/home";
import { resumeContent } from "@/content/resume";

const PEACH = "#ff7a59";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

/** The download arrow, drawn at the label's size so it sits on its line. */
function ArrowDown() {
	return (
		<svg
			viewBox="0 0 16 16"
			aria-hidden
			className="pg-btn-arrow pg-btn-arrow-down"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<title>Download</title>
			<path d="M8 2.5v10M3.5 8.5 8 13l4.5-4.5" />
		</svg>
	);
}

/**
 * The resume opener: the name in giant type with the portrait set into it,
 * the title, one line, then Download PDF and Say hi. The star and the RP
 * mark hang off the name and can be flung around.
 */
export function ResumeHero() {
	const { name, title, location, workStatus } = resumeContent.header;
	const [first, ...rest] = name.split(" ");
	const last = rest.join(" ");
	const [titleLead, titleTrail] = title.split(" & ");

	return (
		<header className="rs-hero">
			<h1 className="rs-hero-title font-display">
				<span className="sr-only">{name}</span>
				<span aria-hidden className="rs-hero-line">
					<span className="hero-word" style={step(0)}>
						{first}
					</span>{" "}
					<PortraitPill />
					<span className="hero-word" style={step(1)}>
						{last}
					</span>
					<span className="rs-hero-star">
						<Throwable className="size-full">
							<StarGlyph className="rs-deco-glyph size-full" color={PEACH} />
						</Throwable>
					</span>
					<span className="rs-hero-mark">
						<Throwable className="size-full">
							<MarkLogo
								className="rs-deco-glyph size-full"
								color="var(--accent)"
							/>
						</Throwable>
					</span>
				</span>
			</h1>
			<p className="rs-hero-role font-display enter-soft" style={step(2)}>
				{titleTrail ? (
					<>
						{titleLead} <span className="rs-amp">&amp;</span> {titleTrail}
					</>
				) : (
					title
				)}
			</p>
			<p className="rs-hero-line-copy enter-soft" style={step(3)}>
				I design products and brands end to end, down to the details that make
				them feel considered.
			</p>
			<div className="rs-hero-actions enter-soft" style={step(4)}>
				<a
					href={resumePdfHref}
					download
					className="pg-btn pg-btn-primary roll-trigger"
				>
					<TextRoll>Download PDF</TextRoll>
					<ArrowDown />
				</a>
				<SayHiButton className="pg-btn roll-trigger">
					<TextRoll>Say hi</TextRoll>
				</SayHiButton>
			</div>
			<p className="rs-hero-meta enter-soft" style={step(5)}>
				<span>{location}</span>
				<span aria-hidden className="rs-hero-meta-dot">
					{" · "}
				</span>
				<span>{workStatus.replace(" - ", ", ")}</span>
			</p>
			{/* Paper has no buttons, so print spells the contact details out. */}
			<p className="rs-print-only rs-print-contact">
				{contact.email} · {contact.linkedin.replace(/^https:\/\/(www\.)?/, "")}
			</p>
		</header>
	);
}
