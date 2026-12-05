import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";

/** A section's big, left-aligned display heading. */
export function SectionHeading({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<h2 className={`cs-heading font-display ${className ?? ""}`}>{children}</h2>
	);
}

/** The heading and its one to three short sentences, on the text column. */
export function SectionIntro({
	heading,
	body,
}: {
	heading: string;
	body?: string;
}) {
	return (
		<Reveal className="cs-col cs-intro">
			<SectionHeading>{heading}</SectionHeading>
			{body ? <p className="cs-lead">{body}</p> : null}
		</Reveal>
	);
}
