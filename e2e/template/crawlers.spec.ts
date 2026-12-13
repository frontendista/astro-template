import { type APIRequestContext, type Page, expect, test } from "@playwright/test";

import { expectNoAxeViolations } from "#e2e/axe";

// The tags contain absolute URLs with the origin of the site (`site` in
// astro.config.ts), not the origin of the test server. So the tests compare
// paths only.
const path = (url: string) => new URL(url).pathname;

/** The `hreflang` links of the page head, as `hreflang path` strings. */
async function getAlternates(page: Page) {
	const links = await page
		.locator('head link[rel="alternate"]')
		.evaluateAll((elements) =>
			elements.map((element) => [element.getAttribute("hreflang"), element.getAttribute("href")]),
		);
	return links.map(([hreflang, href]) => `${hreflang} ${path(href ?? "")}`);
}

/** The text of all sitemaps that the sitemap index lists. */
async function getSitemaps(request: APIRequestContext) {
	const response = await request.get("/sitemap-index.xml");
	expect(response.ok()).toBe(true);
	const index = await response.text();
	const urls = Array.from(index.matchAll(/<loc>([^<]+)<\/loc>/g), ([, loc = ""]) => path(loc));
	expect(urls.length).toBeGreaterThan(0);

	const sitemaps: string[] = [];
	for (const url of urls) {
		const sitemap = await request.get(url);
		expect(sitemap.ok(), url).toBe(true);
		sitemaps.push(await sitemap.text());
	}
	return sitemaps.join("\n");
}

test("crawler reads robots.txt and finds the sitemap", async ({ request }) => {
	const response = await request.get("/robots.txt");

	expect(response.ok()).toBe(true);
	const robots = await response.text();
	expect(robots).toContain("User-agent: *");
	expect(robots).toMatch(/^Sitemap: https?:\/\/\S+\/sitemap-index\.xml$/m);
});

test("crawler finds the sitemap in the page head", async ({ page, request }) => {
	await page.goto("/");
	const href = await page.locator('head link[rel="sitemap"]').getAttribute("href");

	expect(href).toBe("/sitemap-index.xml");
	const response = await request.get(href ?? "");
	expect(response.ok()).toBe(true);
	expect(await response.text()).toContain("<sitemapindex");
});

test("sitemap lists each page in each locale with its translations", async ({ request }) => {
	const sitemap = await getSitemaps(request);
	const urls = Array.from(sitemap.matchAll(/<url><loc>([^<]+)<\/loc>/g), ([, loc = ""]) =>
		path(loc),
	);
	// No not-found page, manifest, or robots.txt.
	const pages = ["/", "/about", "/cs", "/cs/about", "/he", "/he/about"];
	expect(urls).toEqual(expect.arrayContaining(pages));
	expect(urls).toHaveLength(pages.length);

	const about = sitemap.match(/<url><loc>[^<]+\/cs\/about<\/loc>[\s\S]*?<\/url>/)?.[0] ?? "";
	const alternates = Array.from(
		about.matchAll(/<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g),
		([, hreflang, href = ""]) => `${hreflang} ${path(href)}`,
	);
	expect(alternates).toEqual(["en /about", "cs /cs/about", "he /he/about"]);
});

test("crawler finds the canonical URL and the translations of a page", async ({ page }) => {
	await page.goto("/cs/about");

	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/cs\/about$/);
	await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", /\/cs\/about$/);
	expect(await getAlternates(page)).toEqual([
		"en /about",
		"cs /cs/about",
		"he /he/about",
		"x-default /about",
	]);
	await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
});

test("crawler finds the title, description, and language of a page", async ({ page }) => {
	await page.goto("/cs/about");

	await expect(page).toHaveTitle("O webu | Astro Template");
	await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "O webu");
	const description = "Informace o tomto webu.";
	await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", description);
	await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
		"content",
		description,
	);
	await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "cs_CZ");
	const alternateLocales = await page
		.locator('meta[property="og:locale:alternate"]')
		.evaluateAll((elements) => elements.map((element) => element.getAttribute("content")));
	expect(alternateLocales).toEqual(["en_US", "he_IL"]);
	// Structured data is only on the home page.
	await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
});

test("crawler finds the site name in the structured data of the home page", async ({ page }) => {
	await page.goto("/he");

	const data: unknown = JSON.parse(
		(await page.locator('script[type="application/ld+json"]').textContent()) ?? "",
	);
	expect(data).toMatchObject({
		"@context": "https://schema.org",
		"@type": "WebSite",
		name: "Astro Template",
		url: expect.stringMatching(/\/he$/),
		inLanguage: "he",
	});
});

test("search engines do not index the not-found page", async ({ page }) => {
	await page.goto("/this-page-does-not-exist");

	await expect(
		page.getByRole("heading", {
			name: "Page not found",
			level: 1,
		}),
	).toBeVisible();
	await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
	await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
	await expect(page.locator('link[rel="alternate"]')).toHaveCount(0);
	await expect(page.locator('meta[property="og:url"]')).toHaveCount(0);
	// The page exists only in the base locale (src/pages/404.astro).
	await expect(page.locator('meta[property="og:locale:alternate"]')).toHaveCount(0);
	await expectNoAxeViolations(page);
});
