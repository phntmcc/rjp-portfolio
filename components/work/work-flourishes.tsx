import {
	Aperture,
	Dumbbell,
	Flame,
	Mic,
	Palette,
	ShieldCheck,
	Sun,
	Tag,
	Timer,
} from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { FlourishParallax } from "@/components/work/flourish-parallax";

export type FlourishSetId =
	| "byrobbie"
	| "scopeguard"
	| "tigers-den"
	| "photography";

type Enter = "rise" | "swing" | "pop" | "slide-left" | "slide-right";

type Flourish = {
	id: string;
	/** Placement on the card (Tailwind position classes). */
	place: string;
	/** Resting tilt, in degrees. */
	tilt: number;
	enter: Enter;
	delay: 0 | 60 | 120;
	/** How far it leans toward the cursor (0 to 1). */
	depth: number;
	/** Tucks behind the title instead of floating over the card. */
	behind?: boolean;
	body: ReactNode;
};

const ICON = { strokeWidth: 1.75, "aria-hidden": true } as const;

function WaveBars({ color }: { color: string }) {
	return (
		<span className="flex h-6 items-center gap-[3px]">
			{[0.45, 0.8, 1, 0.6, 0.9, 0.5, 0.7].map((height, index) => (
				<span
					// biome-ignore lint/suspicious/noArrayIndexKey: a fixed, static set of bars.
					key={index}
					className="fl-wave-bar w-[3px] rounded-full"
					style={
						{
							height: `${height * 100}%`,
							backgroundColor: color,
							"--bar-i": index,
						} as CSSProperties
					}
				/>
			))}
		</span>
	);
}

/**
 * Three stickers per card, each set unique to its project: different
 * objects, shapes, spots on the card and entrances.
 */
const SETS: Record<FlourishSetId, readonly Flourish[]> = {
	byrobbie: [
		{
			id: "palette",
			place: "left-[-14px] top-[-30px]",
			tilt: -12,
			enter: "swing",
			delay: 0,
			depth: 1,
			body: (
				<span className="fl-blob grid size-[74px] place-items-center bg-[#ff7a59] text-ink">
					<Palette className="size-8" {...ICON} />
				</span>
			),
		},
		{
			id: "price",
			place: "left-[40%] top-[-34px]",
			tilt: 9,
			enter: "pop",
			delay: 60,
			depth: 0.7,
			body: (
				<span className="fl-tag flex h-12 items-center gap-2 pr-4 pl-8 text-[17px] font-semibold text-ink">
					<Tag className="size-[18px]" {...ICON} />
					$0 down
				</span>
			),
		},
		{
			id: "note",
			place: "right-[-14px] top-[44%]",
			tilt: 7,
			enter: "slide-right",
			delay: 120,
			depth: 0.5,
			body: (
				<span className="fl-note relative block w-[124px] bg-[#ffe27a] px-3.5 pt-5 pb-4 font-display text-[17px] leading-[1.15] font-semibold text-ink">
					<span aria-hidden className="fl-tape" />
					Built first. Pay when you love it.
				</span>
			),
		},
	],
	scopeguard: [
		{
			id: "shield",
			place: "right-[22px] top-[-42px]",
			tilt: 12,
			enter: "pop",
			delay: 0,
			depth: 0.8,
			body: (
				<span className="grid size-16 place-items-center rounded-[20px] bg-ink text-[#7aa2ff]">
					<ShieldCheck className="size-8" {...ICON} />
				</span>
			),
		},
		{
			id: "wave",
			place: "left-[12%] top-[-26px]",
			tilt: -6,
			enter: "rise",
			delay: 60,
			depth: 0.6,
			body: (
				<span className="flex h-12 items-center rounded-full bg-surface px-4">
					<WaveBars color="#0052ff" />
				</span>
			),
		},
		{
			id: "mic",
			place: "right-[-14px] top-[46%]",
			tilt: 10,
			enter: "slide-right",
			delay: 120,
			depth: 1,
			body: (
				<span className="fl-blob grid size-[70px] place-items-center bg-[#0052ff] text-white">
					<Mic className="size-8" {...ICON} />
				</span>
			),
		},
	],
	"tigers-den": [
		{
			id: "timer",
			place: "left-[-14px] top-[58%]",
			tilt: 6,
			enter: "slide-left",
			delay: 0,
			depth: 0.7,
			body: (
				<span className="flex h-[52px] items-center gap-2 rounded-[16px] bg-surface px-4 text-[18px] font-semibold text-ink tabular-nums">
					<Timer className="size-5 text-[#c21807]" {...ICON} />
					3:00
				</span>
			),
		},
		{
			id: "dumbbell",
			place: "right-[34%] top-[-34px]",
			tilt: -14,
			enter: "rise",
			delay: 60,
			depth: 1,
			body: (
				<span className="fl-blob-b grid size-[72px] place-items-center bg-surface text-[#c21807]">
					<Dumbbell className="size-8" {...ICON} />
				</span>
			),
		},
		{
			id: "flame",
			place: "left-[-12px] top-[-24px]",
			tilt: -8,
			enter: "swing",
			delay: 120,
			depth: 0.6,
			body: (
				<span className="grid size-16 place-items-center rounded-full bg-[#c21807] text-white">
					<Flame className="size-8" {...ICON} />
				</span>
			),
		},
	],
	photography: [
		{
			id: "sun",
			place: "right-[-12px] top-[-30px]",
			tilt: 0,
			enter: "swing",
			delay: 0,
			depth: 0.8,
			body: (
				<span className="fl-burst grid size-[80px] place-items-center bg-[#ffb547] text-ink">
					<Sun className="size-8" {...ICON} />
				</span>
			),
		},
		{
			id: "film",
			place: "left-[-14px] top-[50%]",
			tilt: -10,
			enter: "slide-left",
			delay: 60,
			depth: 0.6,
			body: (
				<span className="fl-film flex h-11 items-center gap-1.5 px-2.5">
					<span className="h-[22px] w-7 rounded-[3px] bg-[#f4b37a]" />
					<span className="h-[22px] w-7 rounded-[3px] bg-[#7fb3c9]" />
					<span className="h-[22px] w-7 rounded-[3px] bg-[#e6d29a]" />
				</span>
			),
		},
		{
			id: "aperture",
			place: "left-[14%] top-[-32px]",
			tilt: 10,
			enter: "pop",
			delay: 120,
			depth: 1,
			body: (
				<span className="grid size-[66px] place-items-center rounded-full bg-[#10b981] text-ink">
					<Aperture className="size-8" {...ICON} />
				</span>
			),
		},
	],
};

/**
 * The card's stickers. They appear on hover or focus (fine pointer, wide
 * screens only), lean gently toward the cursor, and stay out of reduced motion.
 */
export function WorkFlourishes({ set }: { set: FlourishSetId }) {
	return (
		<span aria-hidden className="contents">
			<FlourishParallax />
			{SETS[set].map((item) => (
				<span
					key={item.id}
					className={`work-flourish ${item.place}`}
					data-enter={item.enter}
					data-behind={item.behind ? "" : undefined}
					style={
						{
							rotate: `${item.tilt}deg`,
							transitionDelay: `${item.delay}ms`,
							"--depth": item.depth,
						} as CSSProperties
					}
				>
					<span className="work-flourish-body">{item.body}</span>
				</span>
			))}
		</span>
	);
}

/** One sticker from the card sets, by id, for reuse on the case-study stage. */
export function FlourishSticker({ id }: { id: string }) {
	for (const set of Object.values(SETS)) {
		const item = set.find((candidate) => candidate.id === id);
		if (item) return <>{item.body}</>;
	}
	return null;
}

/** The sticker ids in a card set, in order. */
export function flourishIds(set: FlourishSetId): string[] {
	return SETS[set].map((item) => item.id);
}
