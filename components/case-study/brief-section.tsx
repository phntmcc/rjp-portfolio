import { Reveal } from "@/components/motion/reveal";
import type { CaseStudyBriefSection } from "@/content/case-studies/types";

/** The pull line, with its highlight phrase set in a pastel pill. */
function Pull({ text, highlight }: { text: string; highlight?: string }) {
	const at = highlight ? text.indexOf(highlight) : -1;
	if (!highlight || at === -1) return <>{text}</>;
	return (
		<>
			{text.slice(0, at)}
			<span className="cs-pull-pill">{highlight}</span>
			{text.slice(at + highlight.length)}
		</>
	);
}

export function BriefSection({ section }: { section: CaseStudyBriefSection }) {
	return (
		<section id={`sec-${section.id}`} className="cs-section cs-brief">
			<h2 className="sr-only">{section.label}</h2>
			<Reveal className="cs-mid">
				<p className="cs-pull font-display">
					<Pull text={section.pull} highlight={section.pullHighlight} />
				</p>
			</Reveal>
			<Reveal delay={0.06} className="cs-col cs-prose">
				<p>{section.situation}</p>
				<p>{section.ask}</p>
			</Reveal>
		</section>
	);
}
