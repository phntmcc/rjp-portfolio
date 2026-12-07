"use client";

import { type ReactNode, useRef } from "react";

const MAX_TILT = 6;

/**
 * Leans a few degrees toward the pointer, like a ticket picked up off a
 * table. Mouse and pen only, and never with reduced motion.
 */
export function TiltCard({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	const ref = useRef<HTMLDivElement>(null);

	const reset = () => {
		const element = ref.current;
		if (!element) return;
		element.style.removeProperty("--rx");
		element.style.removeProperty("--ry");
		element.removeAttribute("data-tilting");
	};

	return (
		<div
			ref={ref}
			className={className}
			onPointerMove={(event) => {
				const element = ref.current;
				if (!element || event.pointerType === "touch") return;
				if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
					return;
				}
				const rect = element.getBoundingClientRect();
				const x = (event.clientX - rect.left) / rect.width - 0.5;
				const y = (event.clientY - rect.top) / rect.height - 0.5;
				element.dataset.tilting = "";
				element.style.setProperty("--rx", `${(-y * MAX_TILT).toFixed(2)}deg`);
				element.style.setProperty("--ry", `${(x * MAX_TILT).toFixed(2)}deg`);
			}}
			onPointerLeave={reset}
		>
			{children}
		</div>
	);
}
