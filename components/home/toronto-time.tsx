"use client";

import { useTorontoTime } from "@/hooks/use-toronto-time";

/** Live Toronto time in tabular figures; renders nothing until hydrated. */
export function TorontoTime({
	prefix,
	className,
}: {
	prefix?: string;
	className?: string;
}) {
	const time = useTorontoTime();
	return (
		<span className={`tabular ${className ?? ""}`}>
			{time ? `${prefix ?? ""}${time}` : null}
		</span>
	);
}
