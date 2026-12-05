import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import {
	type FlourishSetId,
	WorkFlourishes,
} from "@/components/work/work-flourishes";

type WorkTileProps = {
	href: string;
	client: string;
	title: string;
	titleAs?: "h2" | "h3";
	/** The card's pastel ground. */
	pastel: string;
	/** Which sticker set rises around the card on hover. */
	flourishes: FlourishSetId;
	/** How the media sits: a screenshot, a phone, or fanned photos. */
	media: "browser" | "phone" | "fan";
	/** Grid placement classes. */
	className?: string;
	/** Shared element name for the cover morph into the case study. */
	transitionName?: string;
	/** Shared element name for the pastel ground growing into the stage. */
	stageName?: string;
	children: ReactNode;
};

/**
 * A work card: a soft pastel tile with the client and title top right and
 * the work itself rising from the bottom edge. Hover lifts the card, sinks
 * the image a touch and raises stickers above the top edge.
 */
export function WorkTile({
	href,
	client,
	title,
	titleAs: Title = "h2",
	pastel,
	flourishes,
	media,
	className,
	transitionName,
	stageName,
	children,
}: WorkTileProps) {
	return (
		<Link
			href={href}
			data-media={media}
			className={`work-tile ${className ?? ""}`}
			style={{ "--tile-bg": pastel } as CSSProperties}
		>
			<span
				aria-hidden
				className="work-tile-ground"
				style={
					stageName
						? ({
								viewTransitionName: stageName,
								viewTransitionClass: "stage",
							} as CSSProperties)
						: undefined
				}
			/>
			<WorkFlourishes set={flourishes} />
			<div className="work-tile-inner">
				<div className="text-right">
					<p className="work-tile-client">{client}</p>
					<Title className="work-tile-title font-display">{title}</Title>
				</div>
				<div
					className="work-tile-media"
					style={
						transitionName
							? ({
									viewTransitionName: transitionName,
									viewTransitionClass: "cover",
								} as CSSProperties)
							: undefined
					}
				>
					{children}
				</div>
			</div>
		</Link>
	);
}
