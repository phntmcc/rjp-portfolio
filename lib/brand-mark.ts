import { readableOn } from "@/lib/color";

/** Shared "RP" mark geometry, so the header logo and the favicon stay in sync. */
export const BRAND_MARK_PATHS = [
	"M13.3883 3.15148L12.6897 0.434847C12.6257 0.180016 12.3913 -1.90735e-06 12.1237 -1.90735e-06H5.05235C3.45858 -1.90735e-06 2.28871 1.47989 2.67709 3.00653L6.82373 19.311C6.85926 19.449 7.0345 19.4981 7.13633 19.3975L9.49975 17.0643C9.65842 16.9077 9.72236 16.6809 9.66789 16.4658L6.61297 4.37888C6.49219 3.89961 6.85689 3.43671 7.35657 3.43203L13.2036 3.38995C13.3291 3.38995 13.4214 3.27072 13.3906 3.15148H13.3883Z",
	"M13.1421 23.9354C13.0095 24.0593 12.794 23.9962 12.749 23.8208L8.20449 5.6133C8.08134 5.12 8.46025 4.64541 8.97414 4.64541L18.4136 4.58696C18.5249 4.58696 18.622 4.66177 18.6457 4.76932L20.912 14.4646C20.9452 14.6119 20.8339 14.7498 20.6823 14.7498H17.4687L16.4409 14.7358C16.0644 14.7311 15.74 14.4716 15.6571 14.1092L15.1242 11.762C15.0935 11.6217 15.1953 11.4861 15.3421 11.4767L16.4078 11.4206C16.5546 11.4136 16.6588 11.2757 16.6257 11.1354L15.9507 8.23642C15.9271 8.12888 15.83 8.05406 15.7187 8.05406L12.6448 8.07744C12.4909 8.07744 12.3796 8.22005 12.4174 8.36734L15.6666 21.4245C15.6879 21.5063 15.6618 21.5928 15.6002 21.6513L13.1445 23.9401L13.1421 23.9354Z",
] as const;

/**
 * The favicon: a 128 circle in `circle`, the mark at 56% of its height in
 * `mark`, centred on the mark's own bounds (x 2.6–20.9, y 0–24).
 */
function brandFaviconSvg(circle: string, mark: string): string {
	const paths = BRAND_MARK_PATHS.map(
		(d) => `<path d="${d}" fill="${mark}"/>`,
	).join("");
	return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><circle cx="64" cy="64" r="64" fill="${circle}"/><g transform="translate(28.75 28.16) scale(2.987)">${paths}</g></svg>`;
}

/** The favicon for a case study: a circle in its accent, the mark in ink or white. */
export function brandFaviconDataUrl(color: string): string {
	return `data:image/svg+xml,${encodeURIComponent(brandFaviconSvg(color, readableOn(color)))}`;
}
