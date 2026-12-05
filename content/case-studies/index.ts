import { byrobbieCaseStudy } from "@/content/case-studies/byrobbie";
import { scopeguardCaseStudy } from "@/content/case-studies/scopeguard";
import { tigersDenCaseStudy } from "@/content/case-studies/tigers-den";
import type { CaseStudy } from "@/content/case-studies/types";

export const caseStudyRegistry = [
	byrobbieCaseStudy,
	scopeguardCaseStudy,
	tigersDenCaseStudy,
] as const satisfies readonly CaseStudy[];

const caseStudyBySlug = new Map<string, CaseStudy>(
	caseStudyRegistry.map((caseStudy) => [caseStudy.slug, caseStudy]),
);

export function getCaseStudyBySlug(slug: string) {
	return caseStudyBySlug.get(slug) ?? null;
}

export function getAllCaseStudySlugs() {
	return caseStudyRegistry.map((caseStudy) => caseStudy.slug);
}

/** The Role meta tags for a case study, used as the canonical tag set in listings. */
export function getCaseStudyRoleTags(slug: string): readonly string[] {
	const caseStudy = getCaseStudyBySlug(slug);
	if (!caseStudy) {
		return [];
	}

	const role = caseStudy.meta.find(
		(row) => row.kind === "tags" && row.label === "Role",
	);
	return role?.kind === "tags" ? role.tags : [];
}

/** The case study after this one, wrapping from the last back to the first. */
export function getNextCaseStudy(slug: string): CaseStudy | null {
	const index = caseStudyRegistry.findIndex(
		(caseStudy) => caseStudy.slug === slug,
	);
	if (index === -1) return null;
	return caseStudyRegistry[(index + 1) % caseStudyRegistry.length] ?? null;
}

export type { CaseStudy } from "@/content/case-studies/types";
