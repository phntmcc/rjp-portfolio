import type { NextConfig } from "next";

/** The one Supabase project that serves photos (storage) and auth. */
const SUPABASE_HOST = "vxlhoxtlcnrlwtnbodpd.supabase.co";

/**
 * Enforced CSP limited to rules that need no per-request nonce: no framing,
 * no <base> hijack, forms post only here, no plugins (HTTPS is enforced by HSTS). A script-src
 * allowlist would need nonces (Next inlines RSC payload scripts per page),
 * which would make every page dynamic, so it's left out on purpose.
 */
const contentSecurityPolicy = [
	"frame-ancestors 'none'",
	"base-uri 'self'",
	"form-action 'self'",
	"object-src 'none'",
].join("; ");

// HSTS is left to Vercel, which already sends `max-age=63072000` on every
// domain; includeSubDomains/preload would bind subdomains this repo can't see.
const securityHeaders = [
	{ key: "X-Content-Type-Options", value: "nosniff" },
	{ key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
	{
		key: "Permissions-Policy",
		value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
	},
	{ key: "X-Frame-Options", value: "DENY" },
	{ key: "Content-Security-Policy", value: contentSecurityPolicy },
];

const nextConfig: NextConfig = {
	poweredByHeader: false,
	turbopack: {
		root: process.cwd(),
	},
	// exifr probes require("fs"/"zlib") at load; bundled, that logs noise.
	serverExternalPackages: ["exifr"],
	images: {
		qualities: [75, 95],
		remotePatterns: [
			{
				protocol: "https",
				hostname: SUPABASE_HOST,
				pathname: "/storage/v1/object/public/**",
			},
		],
	},
	async headers() {
		return [{ source: "/:path*", headers: securityHeaders }];
	},
};

export default nextConfig;
