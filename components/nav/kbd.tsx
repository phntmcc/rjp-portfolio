import type { ReactNode } from "react";

/** A small keycap chip. Decorative by default (the shortcut is announced elsewhere). */
export function Kbd({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<kbd aria-hidden className={`kbd ${className ?? ""}`.trim()}>
			{children}
		</kbd>
	);
}
