"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/**
 * The closing section's wrapper: flips `data-inview` once a third of it is on
 * screen, which starts the headline's staggered rise and the stickers' pop.
 */
export function ClosingStage({
	children,
	className,
	labelledBy,
}: {
	children: ReactNode;
	className?: string;
	labelledBy: string;
}) {
	const ref = useRef<HTMLElement>(null);
	const [inView, setInView] = useState(false);

	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry?.isIntersecting) {
					setInView(true);
					observer.disconnect();
				}
			},
			{ threshold: 0.3 },
		);
		observer.observe(element);
		return () => observer.disconnect();
	}, []);

	return (
		<section
			ref={ref}
			id="contact"
			aria-labelledby={labelledBy}
			data-inview={inView ? "in" : "pending"}
			className={className}
		>
			{children}
		</section>
	);
}
