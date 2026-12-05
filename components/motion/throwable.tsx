"use client";

import { type ReactNode, useCallback, useRef } from "react";
import { useThrowable } from "@/components/motion/use-throwable";

type ThrowableProps = {
	children: ReactNode;
	className?: string;
	/** Bounce inside the closest ancestor matching this; the viewport if omitted. */
	boundsSelector?: string;
};

/**
 * A wrapper that makes a decorative piece grabbable and throwable (see
 * useThrowable). Stays out of the accessibility tree and the tab order.
 */
export function Throwable({
	children,
	className,
	boundsSelector,
}: ThrowableProps) {
	const ref = useRef<HTMLSpanElement>(null);
	const bounds = useCallback(() => {
		if (!boundsSelector) return null;
		return (
			ref.current?.closest(boundsSelector)?.getBoundingClientRect() ?? null
		);
	}, [boundsSelector]);

	useThrowable(ref, { bounds });

	return (
		<span ref={ref} aria-hidden className={`throwable ${className ?? ""}`}>
			{children}
		</span>
	);
}
