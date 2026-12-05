"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import {
	BrowserFrame,
	PhoneFrame,
} from "@/components/case-study/device-frames";
import { SectionIntro } from "@/components/case-study/section-heading";
import type { CaseStudyScrollSection } from "@/content/case-studies/types";

/**
 * A long page inside its frames, scrolled by the page itself: the frames pin
 * while the section passes and the captures run top to bottom, so the whole
 * site goes by. CSS scroll-driven animation where supported, a scroll
 * listener otherwise. Under reduced motion nothing moves on its own; the
 * frames scroll by hand instead.
 */
export function ScrollSection({
	section,
}: {
	section: CaseStudyScrollSection;
}) {
	const trackRef = useRef<HTMLDivElement>(null);

	// The fallback: write the progress through the track as --p.
	useEffect(() => {
		const track = trackRef.current;
		if (!track) return;
		if (CSS.supports("animation-timeline: view()")) return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		let frame = 0;
		const update = () => {
			frame = 0;
			const rect = track.getBoundingClientRect();
			const range = rect.height - window.innerHeight;
			const progress =
				range > 0 ? Math.min(1, Math.max(0, -rect.top / range)) : 0;
			track.style.setProperty("--p", progress.toFixed(4));
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		update();
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onScroll);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onScroll);
		};
	}, []);

	const { desktop, phone } = section;

	return (
		<section id={`sec-${section.id}`} className="cs-section cs-scrolly">
			<SectionIntro heading={section.heading} body={section.body} />
			<div
				ref={trackRef}
				className="cs-scroll-track"
				data-phone={phone?.length ? "" : undefined}
			>
				<div className="cs-scroll-sticky">
					<div className="cs-scroll-stage">
						<BrowserFrame url={section.url} className="cs-scroll-browser">
							<section
								className="cs-scroll-window"
								// biome-ignore lint/a11y/noNoninteractiveTabindex: scrolls by hand under reduced motion.
								tabIndex={0}
								aria-label={desktop.alt}
							>
								<Image
									src={desktop.src}
									alt=""
									width={desktop.width}
									height={desktop.height}
									sizes="(min-width: 2000px) 1500px, (min-width: 768px) 70vw, 10px"
									draggable={false}
									className="cs-scroll-shot"
								/>
							</section>
						</BrowserFrame>
						{phone?.length ? (
							<PhoneFrame sizes="" className="cs-scroll-phone">
								<section
									className="cs-scroll-window"
									// biome-ignore lint/a11y/noNoninteractiveTabindex: scrolls by hand under reduced motion.
									tabIndex={0}
									aria-label={phone[0]?.alt}
								>
									<span className="cs-scroll-shot">
										{phone.map((slice) => (
											<Image
												key={slice.src}
												src={slice.src}
												alt=""
												width={slice.width}
												height={slice.height}
												sizes="(min-width: 768px) 300px, 70vw"
												draggable={false}
												className="block h-auto w-full"
											/>
										))}
									</span>
								</section>
							</PhoneFrame>
						) : null}
					</div>
				</div>
			</div>
		</section>
	);
}
