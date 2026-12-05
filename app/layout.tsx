import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import {
	Bricolage_Grotesque,
	Geist_Mono,
	Instrument_Sans,
} from "next/font/google";
import type { ReactNode } from "react";
import { OpeningLoader } from "@/components/layout/opening-loader";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { SiteNav } from "@/components/nav/site-nav";
import { SiteOverlaysProvider } from "@/components/nav/site-overlays";
import { RouteTransitions } from "@/components/navigation/route-transitions";
import { site } from "@/content/home";
import { SITE_CONTAINER_MAX_WIDTH_CLASS } from "@/lib/layout-constants";
import { OPENING_LOADER_SCRIPT } from "@/lib/opening-loader";
import { getSupabaseOrigin } from "@/lib/supabase/env";
// Plain CSS, imported here rather than @imported from globals.css: Tailwind
// resolved that @import against the wrong folder, failed, and Turbopack kept
// respawning workers until thousands froze the machine (2026-12-04).
// Kept before globals.css so the cascade order is unchanged.
import "./styles/pages.css";
import "./globals.css";

/** Display grotesque: variable weight plus the optical-size axis. */
const bricolage = Bricolage_Grotesque({
	variable: "--font-bricolage",
	subsets: ["latin"],
	axes: ["opsz"],
	display: "swap",
});

const instrumentSans = Instrument_Sans({
	variable: "--font-instrument",
	subsets: ["latin"],
	display: "swap",
});

/** Mono is kept for the photo EXIF labels. */
const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
	preload: false,
});

const PRODUCTION_URL = "https://www.robbiejpatterson.com";
/* Production always resolves share image URLs against the canonical www
   address; previews and local builds can point elsewhere. */
const siteUrl =
	process.env.VERCEL_ENV === "production"
		? PRODUCTION_URL
		: process.env.NEXT_PUBLIC_SITE_URL || PRODUCTION_URL;

export const metadata: Metadata = {
	metadataBase: new URL(siteUrl),
	title: {
		default: site.title,
		template: `%s | ${site.name}`,
	},
	description: site.description,
	alternates: {
		canonical: "/",
	},
	openGraph: {
		type: "website",
		url: "/",
		siteName: site.name,
		title: site.title,
		description: site.description,
	},
	twitter: {
		card: "summary_large_image",
		title: site.title,
		description: site.description,
	},
	robots: {
		index: true,
		follow: true,
	},
};

export default function RootLayout({ children }: { children: ReactNode }) {
	const supabaseOrigin = getSupabaseOrigin();

	return (
		<html
			lang="en"
			className={`${bricolage.variable} ${instrumentSans.variable} ${geistMono.variable} h-full antialiased`}
			// The opening loader's script sets data-loader before hydration.
			suppressHydrationWarning
		>
			<head>
				{/* Decides before first paint whether this load opens with the
				    loader (first page of a browser session only). */}
				<script
					// biome-ignore lint/security/noDangerouslySetInnerHtml: a static inline script, no user input.
					dangerouslySetInnerHTML={{ __html: OPENING_LOADER_SCRIPT }}
				/>
			</head>
			<body className="flex min-h-full flex-col overflow-x-clip text-ink">
				<OpeningLoader />
				{/* Photos come from a third-party origin, so the DNS and TLS
				    handshake would otherwise sit on the critical path. */}
				{supabaseOrigin ? (
					<>
						<link rel="preconnect" href={supabaseOrigin} crossOrigin="" />
						<link rel="dns-prefetch" href={supabaseOrigin} />
					</>
				) : null}
				<SmoothScroll />
				<RouteTransitions />
				<SiteOverlaysProvider>
					<SiteNav />
					<div
						id="page-content"
						className={`mx-auto flex w-full ${SITE_CONTAINER_MAX_WIDTH_CLASS} flex-1 flex-col px-6 pb-12 pt-[calc(var(--nav-offset)+40px)] sm:px-12`}
					>
						{children}
					</div>
					{/* The insights script only exists on Vercel; elsewhere it 404s. */}
					{process.env.VERCEL ? <Analytics /> : null}
				</SiteOverlaysProvider>
			</body>
		</html>
	);
}
