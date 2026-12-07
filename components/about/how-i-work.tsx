import { Reveal } from "@/components/motion/reveal";
import { aboutContent } from "@/content/about";

/** Three short points, numbered like steps. */
export function HowIWork() {
	const { title, points } = aboutContent.work;

	return (
		<section aria-labelledby="ab-work-title" className="ab-section ab-work">
			<Reveal as="h2" id="ab-work-title" className="ab-kicker font-mono">
				{title}
			</Reveal>
			<ol className="ab-work-list">
				{points.map((point, index) => (
					<Reveal
						as="li"
						key={point.title}
						delay={index * 0.06}
						className="ab-work-point"
					>
						<span aria-hidden className="ab-work-n font-mono tabular">
							{String(index + 1).padStart(2, "0")}
						</span>
						<h3 className="ab-work-title font-display">{point.title}</h3>
						<p className="ab-work-body">{point.body}</p>
					</Reveal>
				))}
			</ol>
		</section>
	);
}
