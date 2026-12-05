export type ResumeExperience = {
	id: string;
	company: string;
	role: string;
	location: string;
	start: string;
	end: string;
	highlights: readonly string[];
};

export const resumeContent = {
	header: {
		name: "Robbie Patterson",
		title: "UX/UI & Brand Designer",
		location: "Toronto, ON",
		workStatus: "Canadian Citizen - USMCA (TN) Eligible",
		summary:
			"I've spent 6+ years designing products and brands end to end: UX, interface and identity, down to the details that make them feel considered. Strong on visual craft, typography and layout, and fluent in HTML and CSS. Delivered ~60% average conversion lift across freelance clients and directed a team of three developers.",
	},
	experience: [
		{
			id: "byrobbie",
			company: "byrobbie",
			role: "Founder & Designer",
			location: "Oshawa, ON",
			start: "Nov 2026",
			end: "Present",
			highlights: [
				"Founded a studio for Durham Region contractors and local businesses, designing its brand, offer, and pricing.",
				"Designed and shipped byrobbie.com and local pages for five towns, scoring 97 to 100 on Lighthouse across performance, accessibility, best practices, and SEO.",
				"Designed live demo sites for five local businesses, each with its own visual direction, phone-first layouts, and motion.",
			],
		},
		{
			id: "kpdi",
			company: "KPDI",
			role: "UX/UI Designer (Contract)",
			location: "Remote",
			start: "Sep 2026",
			end: "Dec 2026",
			highlights: [
				"Designed a marketing campaign end to end: email templates, a landing page, and the UX/UI flow connecting them.",
				"Redesigned case study pages for clearer storytelling and a more consistent visual system.",
			],
		},
		{
			id: "wayward",
			company: "Wayward",
			role: "Frontend Developer & UI Engineer",
			location: "Remote",
			start: "Feb 2024",
			end: "Jan 2026",
			highlights: [
				"Translated Figma designs into accessible, production-ready interfaces for CNN, Rolling Stone, and NBC.",
				"Led a 30-day frontend overhaul that improved load performance by ~50% and sped up partner onboarding.",
				"Owned features from design through implementation on a component-based architecture built for consistency.",
				"Directed a team of three developers and shipped an editorial content tool that sped up workflows by over 50%.",
			],
		},
		{
			id: "cactus-marketing",
			company: "Cactus Marketing",
			role: "UX/UI Designer & Frontend Developer",
			location: "Remote",
			start: "Feb 2022",
			end: "Feb 2024",
			highlights: [
				"Hired as a UX/UI designer and became the primary frontend builder, delivering Webflow apps with gated content, CMS-driven pages, and third-party integrations.",
				"Designed reusable UI component systems that standardized delivery and consistency across client projects.",
				"Haller AI: owned brand identity, UX strategy, and web experience, then designed and built its Webflow app.",
				"Fitnetic: co-designed end-to-end product flows, including onboarding, plan libraries, and purchase paths, with a responsive component system and reusable templates.",
				"Redesigned marketing and product sites for Sapien, Matador, and TDJ Law, improving performance, accessibility, and consistency through component libraries.",
				"Led a large-scale CIRA (.ca) CMS migration with a Python automation tool that cut manual publishing from 1 to 2 hours to about 15 seconds per article.",
			],
		},
		{
			id: "freelance",
			company: "Freelance",
			role: "UX/UI Designer",
			location: "Remote",
			start: "Apr 2020",
			end: "Present",
			highlights: [
				"Improved client conversion rates by ~60% on average through strategic UI improvements and user-centered design across eCommerce and service businesses.",
				"Designed end-to-end digital experiences, including full page builds, user flows, and reusable component libraries.",
				"Built brand systems (logo, type, color, UI) and launch sites for Web3 clients.",
			],
		},
		{
			id: "realtyshop",
			company: "RealtyShop.ca",
			role: "UX/UI Designer Intern",
			location: "Remote",
			start: "Apr 2021",
			end: "May 2021",
			highlights: [
				"Designed real estate marketing packages, including custom property websites and visual identity systems.",
			],
		},
	] satisfies readonly ResumeExperience[],
	skills: {
		groups: [
			{
				id: "design-ui",
				title: "Design & UI",
				items:
					"Figma, Adobe Illustrator, Adobe Photoshop, UI/UX Design, Wireframing, Prototyping, User Flows, Design Systems, Component Libraries, Typography, Visual Hierarchy, Brand Identity, Responsive Design, Accessibility (WCAG)",
			},
			{
				id: "frontend",
				title: "Frontend Development",
				items: "HTML, CSS, JavaScript, Webflow, React",
			},
			{
				id: "platforms-tooling",
				title: "Platforms & Tooling",
				items:
					"CMS-Driven Builds, Git, Figma-to-Code Handoff, Linear, Jira, Claude Code, Midjourney",
			},
		] as const,
	},
	education: {
		degree: "Diploma, Interactive Media Design",
		institution: "Durham College, Ontario, Canada",
		details:
			"GPA 4.85/5.00. Top Graduate, Dean's List and Honour Roll every semester.",
	},
} as const;
