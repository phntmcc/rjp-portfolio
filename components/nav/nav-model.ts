import { getCaseStudyBySlug } from "@/content/case-studies";
import { type QuickMenuItem, quickMenu } from "@/content/home";

/** Top nav links: the quick menu items flagged `inNav`, in menu order. */
export const NAV_LINKS: readonly QuickMenuItem[] = quickMenu.flatMap((group) =>
	group.items.filter((item) => item.inNav),
);

/** Which nav link the current page belongs to, if any. */
export function getActiveNavId(pathname: string): string | null {
	if (pathname.startsWith("/projects")) return "work";
	if (pathname.startsWith("/about")) return "about";
	if (pathname.startsWith("/photography")) return "photos";
	if (pathname.startsWith("/resume")) return "resume";
	return null;
}

function caseStudyAt(pathname: string) {
	const match = /^\/projects\/([^/]+)\/?$/.exec(pathname);
	return match ? getCaseStudyBySlug(match[1]) : null;
}

/** The open case study's brand accent, for recolouring the mark. */
export function getCaseStudyAccent(pathname: string): string | undefined {
	return caseStudyAt(pathname)?.accent;
}

/** The open case study's sections, for the menu's "On this page" group. */
export function getCaseStudySections(pathname: string) {
	return (caseStudyAt(pathname)?.sections ?? []).map(({ id, label }) => ({
		id,
		label,
	}));
}
