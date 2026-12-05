import type { CSSProperties } from "react";
import { ClosingStage } from "@/components/home/closing-stage";
import { CopyEmailBurst } from "@/components/home/copy-email-burst";
import { SayHiMagnet } from "@/components/home/say-hi-magnet";
import { StarGlyph } from "@/components/home/star-glyph";
import { MarkLogo } from "@/components/layout/mark-logo";
import { Throwable } from "@/components/motion/throwable";
import { contact, homeContent } from "@/content/home";

const PEACH = "#ff7a59";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * The sign-off: one big centred line whose words rise in when it scrolls
 * into view, "good" in an emerald pill that wiggles on hover, a star and the
 * RP mark hanging off it, then "Say hi" and "Copy email".
 */
export function HomeClosing() {
	const { lead, accent, trail, body, button, copyButton } = homeContent.closing;
	const words = lead.split(" ");

	return (
		<ClosingStage
			labelledBy="closing-heading"
			className="closing px-4 pt-32 md:pt-48"
		>
			<h2
				id="closing-heading"
				className="closing-title font-display text-center text-ink"
			>
				<span className="sr-only">
					{lead} {accent}
					{trail}
				</span>
				<span aria-hidden className="closing-line">
					{words.map((word, index) => (
						<span key={word}>
							<span className="closing-word" style={step(index)}>
								{word}
							</span>{" "}
						</span>
					))}
					<span className="closing-word" style={step(words.length)}>
						<span className="closing-good">{accent}</span>
						{trail}
					</span>
					<span className="closing-star">
						<Throwable className="size-full">
							<StarGlyph
								className="closing-deco-glyph size-full"
								color={PEACH}
							/>
						</Throwable>
					</span>
					<span className="closing-mark">
						<Throwable className="size-full">
							<MarkLogo
								className="closing-deco-glyph size-full"
								color="var(--accent)"
							/>
						</Throwable>
					</span>
				</span>
			</h2>
			<p
				className="closing-rise mx-auto mt-6 max-w-[48ch] text-center text-[clamp(18px,1.2vw,22px)] leading-[1.5] text-ink-muted md:mt-8"
				style={step(words.length + 1)}
			>
				{body}
			</p>
			<div
				className="closing-rise mt-10 flex flex-wrap items-center justify-center gap-3"
				style={step(words.length + 2)}
			>
				<SayHiMagnet label={button} />
				<CopyEmailBurst email={contact.email} label={copyButton} />
			</div>
		</ClosingStage>
	);
}
