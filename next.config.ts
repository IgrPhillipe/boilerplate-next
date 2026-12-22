import type { NextConfig } from "next";

/**
 * Sent with every response. The policy has no `script-src`: Next.js's inline
 * scripts would need a nonce, which makes every page render per request. It has
 * no `form-action` either, which would block the redirect to GitHub that signing
 * in without JavaScript follows.
 */
const SECURITY_HEADERS = [
	{ key: "X-Content-Type-Options", value: "nosniff" },
	{ key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
	{
		key: "Permissions-Policy",
		value: "camera=(), microphone=(), geolocation=()",
	},
	{
		key: "Content-Security-Policy",
		value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
	},
];

/** Tells browsers to use HTTPS only, for a year. Never in development. */
const HSTS = { key: "Strict-Transport-Security", value: "max-age=31536000" };

const nextConfig: NextConfig = {
	reactCompiler: true,
	poweredByHeader: false,
	headers: () =>
		Promise.resolve([
			{
				source: "/:path*",
				headers:
					process.env.NODE_ENV === "production"
						? [...SECURITY_HEADERS, HSTS]
						: SECURITY_HEADERS,
			},
		]),
};

export default nextConfig;
