/** Every share card is a 1200x630 PNG, the size LinkedIn, X and Slack expect. */
export const OG_SIZE = { width: 1200, height: 630 } as const;

export const OG_CONTENT_TYPE = "image/png";

/** The share cards' colours, matching the tokens in app/globals.css. */
export const OG_COLORS = {
	ground: "#f6f4ef",
	surface: "#ffffff",
	subtle: "#efece6",
	ink: "#141414",
	inkSoft: "rgba(20, 20, 20, 0.8)",
	inkMuted: "#57544f",
	inkFaint: "#6c6862",
	/** The RP mark's green, as in the nav. */
	accent: "#10b981",
	accentInk: "#047857",
	emeraldDeep: "#064e3b",
	peach: "#ff7a59",
	/** The photography stage's sand. */
	sand: "#f0e2c6",
} as const;

export const OG_HOST = "robbiejpatterson.com";

/** Letter spacing in px for a size and an em value, since satori wants px. */
export function tracking(fontSize: number, em: number) {
	return Math.round(fontSize * em * 100) / 100;
}
