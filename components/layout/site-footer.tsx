"use client";

import { useRef } from "react";
import { useSlidingPill } from "@/components/nav/use-sliding-pill";
import { homeContent } from "@/content/home";

/** One centred row of nav-style links, with the same sliding pill as the nav. */
export function SiteFooter() {
	const listRef = useRef<HTMLUListElement>(null);
	const pillRef = useRef<HTMLSpanElement>(null);

	useSlidingPill(listRef, pillRef);

	return (
		<footer className="flex justify-center px-4 pt-24 pb-10 md:pt-32 md:pb-14">
			<nav aria-label="Elsewhere">
				<ul
					ref={listRef}
					className="relative flex flex-wrap items-center justify-center"
				>
					<span ref={pillRef} aria-hidden className="slide-pill" />
					{homeContent.footer.map((link) => (
						<li key={link.id}>
							<a
								href={link.href}
								data-pill-item
								className="nav-item"
								{...("newTab" in link && link.newTab
									? { target: "_blank", rel: "noopener noreferrer" }
									: {})}
							>
								{link.label}
							</a>
						</li>
					))}
				</ul>
			</nav>
		</footer>
	);
}
