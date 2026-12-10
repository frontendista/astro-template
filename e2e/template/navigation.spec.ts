import { expect, test } from "@playwright/test";

test("user opens the about page from the home page", async ({ page }) => {
	await page.goto("/");
	const nav = page.getByRole("navigation", { name: "Main" });
	await expect(nav.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");

	await nav.getByRole("link", { name: "About" }).click();

	await expect(page).toHaveURL("/about");
	await expect(page).toHaveTitle("About | Astro Template");
	await expect(
		page.getByRole("heading", {
			name: "About",
			level: 1,
		}),
	).toBeVisible();
	await expect(nav.getByRole("link", { name: "About" })).toHaveAttribute("aria-current", "page");
	await expect(nav.getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current");
});

test("user opens an unknown URL and goes back to the home page", async ({ page }) => {
	const response = await page.goto("/this-page-does-not-exist");

	expect(response?.status()).toBe(404);
	await expect(page).toHaveTitle("Page not found | Astro Template");
	await expect(
		page.getByRole("heading", {
			name: "Page not found",
			level: 1,
		}),
	).toBeVisible();

	await page.getByRole("link", { name: "Go to the home page" }).click();

	await expect(page).toHaveURL("/");
	await expect(
		page.getByRole("heading", {
			name: "Welcome",
			level: 1,
		}),
	).toBeVisible();
});

// `trailingSlash: "never"` in astro.config.ts, and `trailingSlash: false` in
// vercel.json.
test("links on the pages have no trailing slash and no file extension", async ({ page }) => {
	for (const url of ["/", "/about", "/cs/about", "/this-page-does-not-exist"]) {
		await page.goto(url);
		const hrefs = await page
			.locator("a[href^='/']")
			.evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));

		expect(hrefs.length, url).toBeGreaterThan(0);
		for (const href of hrefs) {
			expect(href, url).toMatch(/^\/$|^\/[^#?]*[^/#?]$/);
			expect(href, url).not.toMatch(/\.html$/);
		}
	}
});
