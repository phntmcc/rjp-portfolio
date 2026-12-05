import { BrowserShot, PhoneShot, PhotoFan } from "@/components/work/work-shots";
import { WorkTile } from "@/components/work/work-tile";
import { homeContent } from "@/content/home";
import type { PhotographyPhoto } from "@/lib/photography";

/**
 * What each browser shot renders at, in card order: up to ~84vw below 992px,
 * then its share of the grid (the 16- and 11-column cards), capped where the
 * grid stops growing.
 */
const SHOT_SIZES = [
	"(min-width: 992px) min(52vw, 880px), 86vw",
	undefined,
	"(min-width: 992px) min(32vw, 560px), 86vw",
] as const;

/** Column spans on the 25-column grid (≥992px), in card order. */
const SPANS = [
	"min-[992px]:col-[1/17]",
	"min-[992px]:col-[17/26]",
	"min-[992px]:col-[1/12]",
	"min-[992px]:col-[12/26]",
] as const;

/**
 * The work: three case studies and a photography card on a 25-column grid
 * (16 + 9, then 11 + 14). Every card spans the full width under 992px.
 */
export function WorkGrid({
	photos,
	headingLevel = "h2",
}: {
	photos: readonly PhotographyPhoto[];
	headingLevel?: "h2" | "h3";
}) {
	const { cards, photography } = homeContent.work;

	return (
		<section aria-label="Work" className="work-grid">
			{cards.map((card, index) => {
				return (
					<WorkTile
						key={card.slug}
						href={`/projects/${card.slug}`}
						client={card.client}
						title={card.title}
						titleAs={headingLevel}
						pastel={card.pastel}
						flourishes={card.slug}
						className={SPANS[index]}
						transitionName={`cover-${card.slug}`}
						stageName={`stage-${card.slug}`}
						media={card.media}
					>
						{card.media === "phone" ? (
							<PhoneShot image={card.image} eager={index < 2} />
						) : (
							<BrowserShot
								image={card.image}
								eager={index < 2}
								priority={index === 0}
								sizes={SHOT_SIZES[index]}
							/>
						)}
					</WorkTile>
				);
			})}
			<WorkTile
				href={photography.href}
				client={photography.client}
				title={photography.title}
				titleAs={headingLevel}
				pastel={photography.pastel}
				flourishes="photography"
				className={SPANS[3]}
				media="fan"
			>
				<PhotoFan photos={photos} />
			</WorkTile>
		</section>
	);
}
