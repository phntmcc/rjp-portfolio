import type { CSSProperties } from "react";
import { Reveal } from "@/components/motion/reveal";
import { resumeContent } from "@/content/resume";

/**
 * Skills as big pills, grouped. Design leads, full width in emerald; the
 * rest follow in a row. Each pill gives a small tilt on hover.
 */
export function ResumeSkills() {
	const [lead, ...others] = resumeContent.skills.groups;

	type Group = (typeof resumeContent.skills.groups)[number];

	const group = (item: Group, index: number, featured = false) => (
		<Reveal
			key={item.id}
			delay={index * 0.06}
			className="rs-skill-group"
			data-featured={featured ? "" : undefined}
		>
			<h3 className="rs-skill-title font-display">{item.title}</h3>
			<ul className="rs-chips">
				{item.items.split(", ").map((skill, skillIndex) => (
					<li
						key={skill}
						className="rs-chip"
						style={{ "--tilt": skillIndex % 2 ? 1 : -1 } as CSSProperties}
					>
						{skill}
					</li>
				))}
			</ul>
		</Reveal>
	);

	return (
		<section aria-labelledby="rs-skills" className="rs-section">
			<Reveal as="h2" id="rs-skills" className="rs-section-title font-display">
				Skills
			</Reveal>
			<div className="rs-skills">
				{group(lead, 0, true)}
				{others.map((item, index) => group(item, index + 1))}
			</div>
		</section>
	);
}
