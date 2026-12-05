"use client";

import Link from "next/link";
import { type MouseEvent, useRef, useState } from "react";
import { useSlidingPill } from "@/components/nav/use-sliding-pill";
import type { CaseStudySection } from "@/content/case-studies/types";
import { useScrollFrame } from "@/hooks/use-scroll-subscription";
import { scrollToElement } from "@/lib/scroll";

type CaseStudySectionRailProps = {
	sections: readonly CaseStudySection[];
};

/** The reading line: a section is current once its top passes this. */
const SCANLINE = 0.32;

/**
 * The section list fixed at the left on wide screens (1280px and up). It
 * slides in once the stage has scrolled away and out again by the next
 * project. The current section is ink, with a pastel pill behind it that
 * glides between items (and follows hover), like the nav's.
 */
export function CaseStudySectionRail({ sections }: CaseStudySectionRailProps) {
	const listRef = useRef<HTMLUListElement>(null);
	const pillRef = useRef<HTMLSpanElement>(null);
	const [activeId, setActiveId] = useState(sections[0]?.id ?? null);
	const [visible, setVisible] = useState(false);

	useSlidingPill(listRef, pillRef, { restKey: `${activeId}-${visible}` });

	useScrollFrame(() => {
		const viewport = window.innerHeight;
		const first = document.getElementById(`sec-${sections[0]?.id}`);
		const next = document.getElementById("cs-next");
		if (!first) return;
		const show =
			first.getBoundingClientRect().top < viewport * 0.35 &&
			(!next || next.getBoundingClientRect().top > viewport * 0.6);
		setVisible(show);

		let current = sections[0]?.id ?? null;
		for (const section of sections) {
			const element = document.getElementById(`sec-${section.id}`);
			if (
				element &&
				element.getBoundingClientRect().top <= viewport * SCANLINE
			) {
				current = section.id;
			}
		}
		setActiveId(current);
	});

	const onSectionClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
		const element = document.getElementById(`sec-${id}`);
		if (!element) return;
		event.preventDefault();
		scrollToElement(element, { extraOffset: 24 });
		history.replaceState(null, "", `#sec-${id}`);
	};

	return (
		<nav
			aria-label="On this page"
			className="cs-rail-nav"
			data-visible={visible ? "" : undefined}
			inert={!visible}
		>
			<ul ref={listRef} className="cs-rail-list">
				<span ref={pillRef} aria-hidden className="slide-pill" />
				<li>
					<Link
						href="/projects"
						data-pill-item
						data-transition-direction="backward"
						className="cs-rail-link cs-rail-back"
					>
						<span aria-hidden>←</span> All work
					</Link>
				</li>
				{sections.map((section) => {
					const active = section.id === activeId;
					return (
						<li key={section.id}>
							<a
								href={`#sec-${section.id}`}
								data-pill-item
								data-pill-rest={active ? "" : undefined}
								data-no-transition="true"
								aria-current={active ? "location" : undefined}
								onClick={(event) => onSectionClick(event, section.id)}
								className="cs-rail-link"
							>
								{section.label}
							</a>
						</li>
					);
				})}
			</ul>
		</nav>
	);
}
