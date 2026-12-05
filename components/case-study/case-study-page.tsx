"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { AtAGlance } from "@/components/case-study/at-a-glance";
import { CaseStudyArticle } from "@/components/case-study/case-study-article";
import { CaseStudySectionRail } from "@/components/case-study/case-study-section-rail";
import { CaseStudyStage } from "@/components/case-study/case-study-stage";
import { NextUp } from "@/components/case-study/next-up";
import {
	initialEntrancePhase,
	useStageEntrance,
} from "@/components/case-study/use-stage-entrance";
import { SiteFooter } from "@/components/layout/site-footer";
import { isViewTransitionActive } from "@/components/navigation/transition-routing";
import type { CaseStudy } from "@/content/case-studies";
import { brandFaviconDataUrl } from "@/lib/brand-mark";

type CaseStudyPageProps = {
	caseStudy: CaseStudy;
	next: CaseStudy;
};

export function CaseStudyPage({ caseStudy, next }: CaseStudyPageProps) {
	// On a fresh load (or a page transition) the panel and cover make their
	// own entrance; arriving through a morph, the morph brings them in. Either
	// way the copy, the collage and the at-a-glance row assemble afterwards.
	const [entrance] = useState(initialEntrancePhase);
	const [animate] = useState(() => !isViewTransitionActive());
	const mainRef = useRef<HTMLElement>(null);
	const accent = caseStudy.accent;
	useStageEntrance(mainRef, caseStudy.slug);

	const style = {
		"--stage-pastel": caseStudy.pastel,
		...(accent ? { "--accent": accent } : {}),
	} as CSSProperties;

	// Propagate the brand accent to the document root so shared chrome outside
	// this page (the nav mark, its progress line) inherits it.
	useEffect(() => {
		if (!accent) return;
		const root = document.documentElement;
		const previous = root.style.getPropertyValue("--accent");
		root.style.setProperty("--accent", accent);
		return () => {
			if (previous) {
				root.style.setProperty("--accent", previous);
			} else {
				root.style.removeProperty("--accent");
			}
		};
	}, [accent]);

	// Recolor the browser-tab favicon to match the brand accent while this
	// case study is open, then restore the original on navigate-away.
	useEffect(() => {
		if (!accent) return;
		const href = brandFaviconDataUrl(accent);
		const links = Array.from(
			document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]'),
		);

		if (links.length === 0) {
			const link = document.createElement("link");
			link.rel = "icon";
			link.type = "image/svg+xml";
			link.href = href;
			document.head.appendChild(link);
			return () => link.remove();
		}

		const originals = links.map((link) => ({
			link,
			href: link.getAttribute("href"),
			type: link.getAttribute("type"),
		}));
		for (const link of links) {
			link.setAttribute("type", "image/svg+xml");
			link.setAttribute("href", href);
		}
		return () => {
			for (const { link, href: originalHref, type } of originals) {
				if (originalHref === null) {
					link.removeAttribute("href");
				} else {
					link.setAttribute("href", originalHref);
				}
				if (type === null) {
					link.removeAttribute("type");
				} else {
					link.setAttribute("type", type);
				}
			}
		};
	}, [accent]);

	return (
		<main
			ref={mainRef}
			id="pageRoot"
			style={style}
			className="case-study-page"
			data-direct={entrance === "settled" ? "" : undefined}
			data-arrival={entrance !== "settled" && animate ? "page" : undefined}
			data-entrance={entrance}
		>
			<CaseStudyStage caseStudy={caseStudy} animate={animate} />
			<AtAGlance caseStudy={caseStudy} />
			<CaseStudySectionRail sections={caseStudy.sections} />
			<article className="cs-body">
				<CaseStudyArticle caseStudy={caseStudy} />
			</article>
			<NextUp next={next} />
			<SiteFooter />
		</main>
	);
}
