import { expect, test } from "@playwright/test";

test("keyboard user skips to the main content", async ({ page }) => {
	// The not-found page has a link in the main content, so the test can check
	// where the focus goes after the skip link.
	await page.goto("/this-page-does-not-exist");
	await expect(
		page.getByRole("heading", {
			name: "Page not found",
			level: 1,
		}),
	).toBeVisible();

	await page.keyboard.press("Tab");
	const skipLink = page.getByRole("link", { name: "Skip to main content" });
	await expect(skipLink).toBeFocused();
	await expect(skipLink).toBeInViewport();

	await page.keyboard.press("Enter");
	await expect(page).toHaveURL(/#main$/);
	await page.keyboard.press("Tab");

	await expect(
		page.getByRole("main").getByRole("link", { name: "Go to the home page" }),
	).toBeFocused();
});
