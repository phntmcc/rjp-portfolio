import Image from "next/image";
import { Reveal } from "@/components/motion/reveal";
import { aboutContent } from "@/content/about";
import { RecordPlayer } from "./record-player";
import { TiltCard } from "./tilt-card";

/**
 * Jon Bellion, kept short: four small stubs, the credit from the 2019 show,
 * the ice cave from the WASH video, and a record to spin.
 */
export function Music() {
	const { label, body, stubs, ice } = aboutContent.music;

	return (
		<section aria-labelledby="ab-music-title" className="ab-sub ab-music">
			<div className="ab-music-head">
				<div className="ab-sub-text">
					<Reveal as="h3" id="ab-music-title" className="ab-kicker font-mono">
						{label}
					</Reveal>
					<Reveal as="p" delay={0.06} className="ab-copy">
						{body}
					</Reveal>
				</div>
				<Reveal delay={0.1} className="ab-record-wrap">
					<RecordPlayer />
				</Reveal>
			</div>

			<ul className="ab-stubs">
				{stubs.map((stub, index) => (
					<Reveal as="li" key={stub.year} delay={index * 0.05}>
						<TiltCard className="ab-stub">
							<div className="ab-stub-photo">
								<Image
									src={stub.photo.src}
									alt={stub.photo.alt}
									width={stub.photo.width}
									height={stub.photo.height}
									sizes="(min-width: 1024px) 18vw, 44vw"
									className="block h-full w-full object-cover"
								/>
							</div>
							<div className="ab-stub-body">
								<span className="ab-stub-year font-mono tabular">
									{stub.year}
								</span>
								<span className="ab-stub-venue font-display">{stub.venue}</span>
								<span className="ab-stub-city">{stub.city}</span>
							</div>
						</TiltCard>
						{"note" in stub ? (
							<p className="ab-stub-note">
								{stub.note}{" "}
								<a
									href={stub.link.href}
									target="_blank"
									rel="noopener noreferrer"
									className="ab-link"
								>
									{stub.link.label}
									<span className="sr-only"> (opens in a new tab)</span>
								</a>
							</p>
						) : null}
					</Reveal>
				))}
			</ul>

			<Reveal as="figure" className="ab-ice">
				<div className="ab-ice-photo">
					<Image
						src={ice.photo.src}
						alt={ice.photo.alt}
						width={ice.photo.width}
						height={ice.photo.height}
						sizes="(min-width: 1024px) 300px, 150px"
						className="block h-full w-full object-cover"
					/>
				</div>
				<figcaption className="ab-ice-line font-display">
					{ice.before}
					<a
						href={ice.link.href}
						target="_blank"
						rel="noopener noreferrer"
						className="ab-link"
					>
						{ice.link.label}
						<span className="sr-only"> (opens in a new tab)</span>
					</a>
					{ice.after}
				</figcaption>
			</Reveal>
		</section>
	);
}
