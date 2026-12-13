import { readFileSync, readdirSync } from "node:fs";

import { expect, test } from "@playwright/test";

interface VercelConfig {
	headers: { source: string; headers: { key: string; value: string }[] }[];
}

const vercelConfig: VercelConfig = JSON.parse(readFileSync("vercel.json", "utf8"));

/**
 * The regular expression of a `source` in vercel.json. The test supports
 * literal paths and regular expression groups (`/assets/(.*)`). It fails for
 * other syntax (for example, `:param`), so that it does not check a rule
 * incorrectly.
 */
function toSourcePattern(source: string) {
	const parts = source.split(/(\([^)]*\))/);
	if (parts.some((part, index) => index % 2 === 0 && /[:*+?{}()]/.test(part))) {
		throw new Error(
			`The test cannot read the header source "${source}" of vercel.json. Add its syntax to \`toSourcePattern\` in e2e/template/deployment.spec.ts.`,
		);
	}
	const pattern = parts
		.map((part, index) => (index % 2 === 0 ? part.replace(/[.^$|[\]\\]/g, "\\$&") : part))
		.join("");
	return new RegExp(`^${pattern}$`);
}

/**
 * The headers that vercel.json sends for `path`, with lowercase names. When
 * two rules set the same header, the later rule wins.
 */
function getVercelHeaders(path: string) {
	const headers = new Map<string, string>();
	for (const rule of vercelConfig.headers) {
		if (toSourcePattern(rule.source).test(path)) {
			for (const { key, value } of rule.headers) {
				headers.set(key.toLowerCase(), value);
			}
		}
	}
	return headers;
}

// The build files (JavaScript and CSS) have a content hash in their names, so
// each new version has a new URL, and browsers can keep them for one year
// (`immutable`). The other files (pages, the manifest, icons) keep their URLs,
// so browsers must not keep them. The preview server sends only the headers of
// the `/(.*)` rule (src/integrations/local-server.ts), so the test reads
// vercel.json.
test("vercel.json caches only the files with a content hash", async ({ page }) => {
	await page.goto("/");
	const toPath = (url: string | null) => new URL(url ?? "", page.url()).pathname;
	const buildFiles = (
		await page
			.locator('script[src], link[rel="stylesheet"], link[rel="modulepreload"]')
			.evaluateAll((elements) =>
				elements.map((element) => element.getAttribute("src") ?? element.getAttribute("href")),
			)
	).map(toPath);
	const linkedFiles = (
		await page
			.locator(
				'link[rel="manifest"], link[rel="sitemap"], link[rel~="icon"], link[rel="apple-touch-icon"]',
			)
			.evaluateAll((elements) => elements.map((element) => element.getAttribute("href")))
	).map(toPath);
	const otherFiles = [
		"/",
		"/about",
		"/cs",
		"/cs/about",
		"/404.html",
		"/robots.txt",
		"/sitemap-0.xml",
		...readdirSync("public").map((name) => `/${name}`),
		...linkedFiles,
	];

	expect(buildFiles.length).toBeGreaterThan(0);
	for (const path of buildFiles) {
		expect(getVercelHeaders(path).get("cache-control"), path).toContain("immutable");
	}
	for (const path of otherFiles) {
		expect(getVercelHeaders(path).get("cache-control") ?? "", path).not.toContain("immutable");
	}
});

// The preview server sends the media type of the file extension. Vercel needs
// the header in vercel.json.
test("vercel.json sends the manifest with the media type of a web app manifest", async ({
	page,
}) => {
	await page.goto("/");
	const href = await page.locator('link[rel="manifest"]').getAttribute("href");
	const path = new URL(href ?? "", page.url()).pathname;

	expect(getVercelHeaders(path).get("content-type")).toBe("application/manifest+json");
});

// `@astrojs/solid-js` turns on the Vite manifest of the client build. It shows
// the dependency paths, so the build removes it (`buildDirs` in
// src/integrations/build-dirs.ts).
test("build does not deploy the Vite manifest", async ({ request }) => {
	const response = await request.get("/.vite/manifest.json");

	expect(response.status()).toBe(404);
});
