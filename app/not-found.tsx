import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { StarGlyph } from "@/components/home/star-glyph";
import { MarkLogo } from "@/components/layout/mark-logo";
import { Throwable } from "@/components/motion/throwable";
import { EntranceMain } from "@/components/navigation/entrance-main";
import { TextRoll } from "@/components/ui/text-roll";
import { FlourishSticker } from "@/components/work/work-flourishes";

export const metadata: Metadata = {
	title: "Page not found",
	robots: { index: false, follow: true },
};

const PEACH = "#ff7a59";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

function Piece({
	className,
	index,
	children,
}: {
	className: string;
	index: number;
	children: ReactNode;
}) {
	return (
		<span className={`nf-piece ${className}`} style={step(index)}>
			<Throwable>
				<span className="nf-piece-body">{children}</span>
			</Throwable>
		</span>
	);
}

/**
 * The 404: one big line, one small one and the way home, with the RP mark
 * and a few stickers scattered around to fling. The full stop is loose too.
 */
export default function NotFound() {
	return (
		<EntranceMain className="pg nf-page">
			<section aria-labelledby="nf-title" className="nf-stage">
				<h1 id="nf-title" className="nf-title font-display">
					<span className="sr-only">Lost the plot. Page not found.</span>
					<span aria-hidden>
						<span className="hero-word" style={step(0)}>
							Lost
						</span>{" "}
						<span className="hero-word" style={step(1)}>
							the
						</span>{" "}
						<span className="nf-last">
							<span className="hero-word" style={step(2)}>
								plot
							</span>
							<span className="nf-dot">
								<Throwable className="size-full">
									<span className="nf-dot-glyph" />
								</Throwable>
							</span>
						</span>
					</span>
				</h1>
				<p className="nf-line enter-soft" style={step(3)}>
					This page doesn&rsquo;t exist.{" "}
					<span className="nf-line-2">
						Everything else is right where I left it.
					</span>
				</p>
				<div className="nf-actions enter-soft" style={step(4)}>
					<Link href="/" className="pg-btn pg-btn-primary roll-trigger">
						<TextRoll>Take me home</TextRoll>
					</Link>
				</div>

				<span aria-hidden className="nf-pieces">
					<Piece className="nf-piece-mark" index={0}>
						<MarkLogo className="block size-full" color="var(--accent)" />
					</Piece>
					<Piece className="nf-piece-star" index={1}>
						<StarGlyph className="block size-full" color={PEACH} />
					</Piece>
					<Piece className="nf-piece-sun" index={2}>
						<FlourishSticker id="sun" />
					</Piece>
					<Piece className="nf-piece-palette" index={3}>
						<FlourishSticker id="palette" />
					</Piece>
				</span>
			</section>
		</EntranceMain>
	);
}
