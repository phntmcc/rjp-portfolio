import Image from "next/image";
import Link from "next/link";
import { SayHiMagnet } from "@/components/home/say-hi-magnet";
import { Reveal } from "@/components/motion/reveal";
import { TextRoll } from "@/components/ui/text-roll";
import { aboutContent } from "@/content/about";
import { ArrowRight } from "./arrow-right";

/**
 * The sign-off: the same magnetic "Say hi" as the home page, the work, and
 * delivery day with the car as a print to close the story.
 */
export function SayHi() {
	const { title, primary, secondary, photo, caption } = aboutContent.sayHi;

	return (
		<section aria-labelledby="ab-hi-title" className="ab-section ab-hi">
			<div className="ab-hi-text">
				<Reveal as="h2" id="ab-hi-title" className="ab-title font-display">
					{title}
				</Reveal>
				<Reveal delay={0.08} className="ab-hi-actions">
					<SayHiMagnet label={primary} />
					<Link
						href={secondary.href}
						className="nav-item closing-btn roll-trigger"
					>
						<TextRoll>{secondary.label}</TextRoll>
						<ArrowRight />
					</Link>
				</Reveal>
			</div>
			<Reveal delay={0.12} className="ab-hi-print-wrap">
				<figure className="ab-print ab-hi-print">
					<span aria-hidden className="ab-print-tape" />
					<div className="ab-print-photo">
						<Image
							src={photo.src}
							alt={photo.alt}
							width={photo.width}
							height={photo.height}
							sizes="(min-width: 1024px) 360px, 260px"
							className="block h-full w-full object-cover"
						/>
					</div>
					<figcaption className="ab-print-caption font-mono">
						{caption}
					</figcaption>
				</figure>
			</Reveal>
		</section>
	);
}
