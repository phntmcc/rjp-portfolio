import { caseStudyRegistry } from "@/content/case-studies";
import type { CaseStudyCard } from "@/content/case-studies/types";

export const site = {
	name: "Robbie Patterson",
	title: "Robbie Patterson | UX/UI & Brand Designer",
	description:
		"UX/UI and brand designer. Products, identities and websites, designed end to end and taken all the way to launch. Open to work.",
} as const;

/** Single source of truth for profile contact links (email + social). */
export const contact = {
	email: "robbie@robbiejpatterson.com",
	linkedin: "https://www.linkedin.com/in/robbiejpatterson/",
	github: "https://github.com/phntmcc/",
} as const;

export const contactMailto = `mailto:${contact.email}` as const;

export const resumePdfHref = "/assets/Robbie-Patterson-Resume.pdf" as const;

export type QuickMenuItem = {
	id: string;
	label: string;
	href: string;
	/** Single lowercase letter that triggers the row while the menu is open. */
	shortcut: string;
	/** Opens in a new tab (other sites and the PDF). */
	newTab?: boolean;
	/** Also shown as a link in the top nav. */
	inNav?: boolean;
};

export type QuickMenuGroup = {
	id: string;
	label: string;
	items: readonly QuickMenuItem[];
};

/**
 * The quick menu ("/" or Cmd/Ctrl+K). Also the source for the top nav links:
 * every item flagged `inNav` appears there, in this order.
 */
export const quickMenu: readonly QuickMenuGroup[] = [
	{
		id: "go-to",
		label: "Go to",
		items: [
			{ id: "home", label: "Home", href: "/", shortcut: "h" },
			{
				id: "work",
				label: "Work",
				href: "/projects",
				shortcut: "w",
				inNav: true,
			},
			{
				id: "about",
				label: "About",
				href: "/about",
				shortcut: "a",
				inNav: true,
			},
			{
				id: "photos",
				label: "Photos",
				href: "/photography",
				shortcut: "p",
				inNav: true,
			},
			{
				id: "resume",
				label: "Resume",
				href: "/resume",
				shortcut: "r",
				inNav: true,
			},
		],
	},
	{
		id: "elsewhere",
		label: "Elsewhere",
		items: [
			{
				id: "linkedin",
				label: "LinkedIn",
				href: contact.linkedin,
				shortcut: "l",
				newTab: true,
			},
			{
				id: "github",
				label: "GitHub",
				href: contact.github,
				shortcut: "g",
				newTab: true,
			},
			{
				id: "email",
				label: "Email",
				href: contactMailto,
				shortcut: "e",
			},
			{
				id: "resume-pdf",
				label: "Resume PDF",
				href: resumePdfHref,
				shortcut: "d",
				newTab: true,
			},
		],
	},
];

/** A home work card: the case study's own card, pastel and slug. */
export type WorkCardContent = CaseStudyCard & {
	slug: (typeof caseStudyRegistry)[number]["slug"];
	pastel: string;
};

export const homeContent = {
	intro: {
		greeting: "Hi, I'm",
		name: "Robbie.",
		lead: "I design",
		words: [
			{ word: "brands", slug: "byrobbie" },
			{ word: "products", slug: "scopeguard" },
			{ word: "websites", slug: "tigers-den" },
		],
		/** Shown instead of the cycling word under reduced motion. */
		staticWords: "brands, products and websites",
		subtitle:
			"UX/UI and brand designer in Toronto, founder of byrobbie, and open to full-time roles.",
	},
	work: {
		/* The cards live with their case studies, so the card and the stage
		   it opens into share one pastel and one image. */
		cards: caseStudyRegistry.map(
			(caseStudy): WorkCardContent => ({
				slug: caseStudy.slug,
				pastel: caseStudy.pastel,
				...caseStudy.card,
			}),
		),
		photography: {
			href: "/photography",
			client: "Off the clock",
			title: "Photography",
			pastel: "#f0e2c6",
		},
	},
	closing: {
		lead: "Let's make something",
		accent: "good",
		trail: "",
		body: "Open to full-time UX/UI and brand design roles, in Toronto or remote.",
		button: "Say hi",
		copyButton: "Copy email",
	},
	contactModal: {
		heading: "Say hi.",
		body: "Open to full-time UX/UI and brand design roles, in Toronto or remote.",
	},
	footer: [
		{ id: "linkedin", label: "LinkedIn", href: contact.linkedin, newTab: true },
		{ id: "github", label: "GitHub", href: contact.github, newTab: true },
		{ id: "email", label: "Email", href: contactMailto },
		{ id: "resume", label: "Resume", href: "/resume" },
	],
} as const;
