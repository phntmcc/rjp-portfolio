import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Reveal } from "@/components/motion/reveal";
import { TextRoll } from "@/components/ui/text-roll";
import { getCaseStudyBySlug } from "@/content/case-studies";
import {
	type ResumeExperience as ResumeRole,
	resumeContent,
} from "@/content/resume";

/**
 * A pastel per role. A role with a case study takes that project's own
 * pastel, so the card matches the work it opens.
 */
const ROLE_PASTELS: Record<string, string> = {
	kpdi: "#dce9d3",
	wayward: "#e3dcf5",
	"cactus-marketing": "#d3efe1",
	freelance: "#f9e7b9",
	realtyshop: "#f5d9e5",
};

const FALLBACK_PASTEL = "#ece6da";

function ArrowRight() {
	return (
		<svg
			viewBox="0 0 16 16"
			aria-hidden
			className="pg-btn-arrow pg-btn-arrow-right"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<title>Arrow</title>
			<path d="M2.5 8h10M8.5 3.5 13 8l-4.5 4.5" />
		</svg>
	);
}

function Role({ role, index }: { role: ResumeRole; index: number }) {
	const caseStudy = getCaseStudyBySlug(role.id);
	const pastel = caseStudy?.pastel ?? ROLE_PASTELS[role.id] ?? FALLBACK_PASTEL;

	return (
		<Reveal
			as="li"
			delay={Math.min(index, 2) * 0.06}
			className="rs-role"
			data-has-peek={caseStudy ? "" : undefined}
		>
			<article
				className="rs-role-card"
				style={{ "--role-pastel": pastel } as CSSProperties}
				aria-labelledby={`role-${role.id}`}
			>
				{caseStudy ? (
					/* The project's card peeks up from behind on hover. */
					<span aria-hidden className="rs-role-peek">
						<Image
							src={caseStudy.card.image.src}
							alt=""
							width={caseStudy.card.image.width}
							height={caseStudy.card.image.height}
							sizes="(min-width: 1800px) 520px, 360px"
							className="block h-auto w-full"
						/>
					</span>
				) : null}
				<div className="rs-role-when">
					<p className="rs-role-period font-display tabular">
						<span>{role.start}</span>
						<span className="rs-role-dash"> – </span>
						<span>{role.end}</span>
					</p>
					<p className="rs-role-place">{role.location}</p>
				</div>
				<div className="rs-role-body">
					<h3 id={`role-${role.id}`} className="rs-role-company font-display">
						{role.company}
					</h3>
					<p className="rs-role-title">{role.role}</p>
					<ul className="rs-role-points">
						{role.highlights.map((highlight) => (
							<li key={highlight}>{highlight}</li>
						))}
					</ul>
					{caseStudy ? (
						<Link
							href={`/projects/${caseStudy.slug}`}
							className="pg-btn rs-role-link roll-trigger"
						>
							<TextRoll>Read the case study</TextRoll>
							<ArrowRight />
						</Link>
					) : null}
				</div>
			</article>
		</Reveal>
	);
}

/**
 * Experience: one pastel card per role. The dates sit in a column that
 * stays put while a long role scrolls past; hovering a card deepens its
 * pastel, and byrobbie's project card peeks up from behind it.
 */
export function ResumeExperience() {
	return (
		<section aria-labelledby="rs-experience" className="rs-section">
			<Reveal
				as="h2"
				id="rs-experience"
				className="rs-section-title font-display"
			>
				Experience
			</Reveal>
			<ol className="rs-roles">
				{resumeContent.experience.map((role, index) => (
					<Role key={role.id} role={role} index={index} />
				))}
			</ol>
		</section>
	);
}
