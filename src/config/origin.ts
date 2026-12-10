/** The production origin, without a trailing slash. Change it in each new project. */
const defaultOrigin = "https://example.com";

/**
 * `production`, `preview`, or `development` on Vercel, `undefined` elsewhere.
 * Needs "Automatically expose System Environment Variables" (on by default).
 */
const vercelEnv = process.env["VERCEL_ENV"];

function getVercelOrigin(name: "VERCEL_PROJECT_PRODUCTION_URL" | "VERCEL_URL") {
	const host = process.env[name];
	if (!host) {
		throw new Error(`VERCEL_ENV is "${vercelEnv}", but ${name} is not set.`);
	}
	return `https://${host}`;
}

/**
 * The `site` of this build: the production domain on Vercel production, the
 * deployment URL on Vercel preview, and `defaultOrigin` elsewhere.
 */
export const siteOrigin =
	vercelEnv === "production"
		? getVercelOrigin("VERCEL_PROJECT_PRODUCTION_URL")
		: vercelEnv === "preview"
			? getVercelOrigin("VERCEL_URL")
			: defaultOrigin;

/** Vercel preview and development builds get `noindex`. Local builds match production. */
export const isIndexable = vercelEnv === undefined || vercelEnv === "production";

/** The local server origin: `https://example.com` → `https://example.localhost`. */
export const developmentOrigin = (() => {
	const url = new URL(defaultOrigin);
	url.hostname = url.hostname.replace(/[^.]+$/, "localhost");
	return url.origin;
})();
