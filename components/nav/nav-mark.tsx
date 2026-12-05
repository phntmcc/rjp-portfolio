import Link from "next/link";
import { MarkLogo } from "@/components/layout/mark-logo";
import { site } from "@/content/home";

/** The RP mark, home link. Takes the case study accent; tilts on hover. */
export function NavMark({ accent }: { accent?: string }) {
	return (
		<Link
			href="/"
			aria-label={`${site.name}, home`}
			className="nav-mark grid size-11 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
		>
			<MarkLogo className="nav-mark-glyph size-6 md:size-7" color={accent} />
		</Link>
	);
}
