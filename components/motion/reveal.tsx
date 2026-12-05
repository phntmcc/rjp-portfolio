"use client";

import {
	type CSSProperties,
	type ElementType,
	type ReactNode,
	useLayoutEffect,
	useRef,
} from "react";
import {
	isPageTransitionActive,
	isViewTransitionActive,
	whenPageRevealed,
} from "@/components/navigation/transition-routing";

type RevealProps = {
	children: ReactNode;
	/** Seconds; for small staggers between siblings. */
	delay?: number;
	as?: ElementType;
	className?: string;
	id?: string;
	/** Extra data attributes for styling hooks. */
	[data: `data-${string}`]: string | undefined;
};

/**
 * Fades and rises its content 12px the first time it enters the viewport.
 * Content already on screen when a morph lands is shown instantly, since the
 * morph itself is the entrance; on screen when a page transition brings the
 * page in, it rises as the page is revealed.
 */
export function Reveal({
	children,
	delay = 0,
	as: Tag = "div",
	className,
	id,
	...data
}: RevealProps) {
	const ref = useRef<HTMLElement>(null);

	useLayoutEffect(() => {
		const element = ref.current;
		if (!element) return;

		const reduce = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		const rect = element.getBoundingClientRect();
		const onScreen = rect.top < window.innerHeight && rect.bottom > 0;
		// Set imperatively: the rendered attribute never changes, so React will
		// not write it back over these on a re-render.
		if (reduce || (onScreen && isViewTransitionActive())) {
			element.dataset.reveal = "instant";
			return;
		}
		if (onScreen && isPageTransitionActive()) {
			// Behind the page's own entrance, cascading down the screen.
			const depth = Math.min(1, Math.max(0, rect.top / window.innerHeight));
			element.style.setProperty(
				"--reveal-enter",
				`${(0.28 + depth * 0.32).toFixed(2)}s`,
			);
			return whenPageRevealed(() => {
				element.dataset.reveal = "shown";
			});
		}

		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					element.dataset.reveal = "shown";
					observer.disconnect();
				}
			},
			{ rootMargin: "0px 0px -8% 0px" },
		);
		observer.observe(element);
		return () => observer.disconnect();
	}, []);

	return (
		<Tag
			ref={ref}
			id={id}
			{...data}
			data-reveal="pending"
			className={className}
			style={
				delay ? ({ "--reveal-delay": `${delay}s` } as CSSProperties) : undefined
			}
		>
			{children}
		</Tag>
	);
}
