import { expect, test } from "@playwright/test";

import { expectNoAxeViolations } from "#e2e/axe";

test("user reads a page in Czech", async ({ page }) => {
	await page.goto("/cs/about");

	await expect(page.locator("html")).toHaveAttribute("lang", "cs");
	await expect(page).toHaveTitle("O webu | Astro Template");
	await expect(
		page.getByRole("heading", {
			name: "O webu",
			level: 1,
		}),
	).toBeVisible();
	await expectNoAxeViolations(page);

	// Links keep the locale.
	await page
		.getByRole("navigation", { name: "Hlavní" })
		.getByRole("link", { name: "Domů" })
		.click();

	await expect(page).toHaveURL("/cs");
	await expect(
		page.getByRole("heading", {
			name: "Vítejte",
			level: 1,
		}),
	).toBeVisible();
});

test("user reads a page in Hebrew from right to left", async ({ page }) => {
	await page.goto("/he");

	await expect(page.locator("html")).toHaveAttribute("lang", "he");
	await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
	await expect(
		page.getByRole("heading", {
			name: "ברוכים הבאים",
			level: 1,
		}),
	).toBeVisible();
	await expectNoAxeViolations(page);
});

test("user changes the language and stays on the same page", async ({ page }) => {
	await page.goto("/about");
	const languages = page.getByRole("navigation", { name: "Language" });
	await expect(languages.getByRole("link", { name: "English" })).toHaveAttribute(
		"aria-current",
		"true",
	);

	await languages.getByRole("link", { name: "Čeština" }).click();

	await expect(page).toHaveURL("/cs/about");
	await expect(
		page.getByRole("heading", {
			name: "O webu",
			level: 1,
		}),
	).toBeVisible();
	await expect(
		page.getByRole("navigation", { name: "Jazyk" }).getByRole("link", { name: "Čeština" }),
	).toHaveAttribute("aria-current", "true");
});

// Static hosts have one `404.html` for all URLs, so the not-found page is only
// in the base locale (src/pages/404.astro).
test("user opens an unknown URL with a locale and sees the not-found page in English", async ({
	page,
}) => {
	const response = await page.goto("/cs/this-page-does-not-exist");

	expect(response?.status()).toBe(404);
	await expect(page.locator("html")).toHaveAttribute("lang", "en");
	await expect(
		page.getByRole("heading", {
			name: "Page not found",
			level: 1,
		}),
	).toBeVisible();

	// The page exists in no other locale, so each language link opens the home
	// page of its locale.
	const languages = page.getByRole("navigation", { name: "Language" });
	await expect(languages.getByRole("link", { name: "Čeština" })).toHaveAttribute("href", "/cs");
	await expect(languages.getByRole("link", { name: "עברית" })).toHaveAttribute("href", "/he");
});

// The site has its own translations. The browser decides from the HTML that it
// loads, so the test reads the HTML without JavaScript.
test("browser does not offer to translate the pages", async ({ request }) => {
	for (const url of ["/", "/cs/about", "/he", "/does-not-exist"]) {
		const html = await (await request.get(url)).text();

		expect(html, url).toMatch(/<html [^>]*translate="no"/);
		expect(html, url).toContain('<meta name="google" content="notranslate">');
	}
});

test("installed app shows its texts in the language of the user", async ({ request }) => {
	const manifest: unknown = await (await request.get("/manifest.webmanifest")).json();

	expect(manifest).toMatchObject({
		lang: "en",
		dir: "ltr",
		name: "Astro Template",
		description: "A static site built with Astro.",
		description_localized: {
			cs: {
				value: "Statický web vytvořený v Astru.",
				lang: "cs",
				dir: "ltr",
			},
			he: {
				value: "אתר סטטי שנבנה עם Astro.",
				lang: "he",
				dir: "rtl",
			},
		},
	});
});
