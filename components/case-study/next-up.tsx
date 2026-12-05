import { Reveal } from "@/components/motion/reveal";
import type { FlourishSetId } from "@/components/work/work-flourishes";
import { BrowserShot, PhoneShot } from "@/components/work/work-shots";
import { WorkTile } from "@/components/work/work-tile";
import type { CaseStudy } from "@/content/case-studies/types";

/**
 * The way on: a big "Next up" and the next study's own home card, full
 * width, which opens into its stage just like it does from the home page.
 */
export function NextUp({ next }: { next: CaseStudy }) {
	return (
		<section id="cs-next" aria-labelledby="cs-next-heading" className="cs-next">
			<Reveal
				as="h2"
				id="cs-next-heading"
				className="cs-next-heading font-display"
			>
				Next up
			</Reveal>
			<Reveal className="cs-next-tile">
				<WorkTile
					href={`/projects/${next.slug}`}
					client={next.card.client}
					title={next.card.title}
					titleAs="h3"
					pastel={next.pastel}
					flourishes={next.slug as FlourishSetId}
					media={next.card.media}
					transitionName={`cover-${next.slug}`}
					stageName={`stage-${next.slug}`}
				>
					{next.card.media === "phone" ? (
						<PhoneShot image={next.card.image} />
					) : (
						<BrowserShot image={next.card.image} />
					)}
				</WorkTile>
			</Reveal>
		</section>
	);
}
