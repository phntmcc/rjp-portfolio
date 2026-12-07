import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";
import { aboutContent } from "@/content/about";

/** Life outside work: the heading, the one-line intro, then each part. */
export function OffTheClock({ children }: { children: ReactNode }) {
	const { title, body } = aboutContent.off;

	return (
		<section aria-labelledby="ab-off-title" className="ab-off">
			<div className="ab-section ab-off-head">
				<Reveal as="h2" id="ab-off-title" className="ab-title font-display">
					{title}
				</Reveal>
				<Reveal as="p" delay={0.06} className="ab-copy">
					{body}
				</Reveal>
			</div>
			{children}
		</section>
	);
}
