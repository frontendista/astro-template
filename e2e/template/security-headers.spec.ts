import { expect, test } from "@playwright/test";

declare global {
	interface Window {
		cspViolations: string[];
	}
}

// The Content Security Policy is enforced (see vercel.json). The browser blocks
// what the policy does not allow, so this test makes sure that the site obeys
// it.
test("user opens pages without Content Security Policy violations", async ({ page }) => {
	await page.addInitScript(() => {
		window.cspViolations = [];
		document.addEventListener("securitypolicyviolation", (event) => {
			window.cspViolations.push(`${event.violatedDirective} ${event.blockedURI}`);
		});
	});
	// The browser writes invalid policies and unknown directives or features to
	// the console.
	const policyWarnings: string[] = [];
	page.on("console", (message) => {
		if (/content security policy|permissions-policy/i.test(message.text())) {
			policyWarnings.push(message.text());
		}
	});

	// The not-found page is `/404.html`: `astro preview` sends no headers with
	// the 404 response for an unknown URL. Vercel sends them.
	for (const url of ["/", "/cs/about", "/he", "/404.html"]) {
		const response = await page.goto(url);
		expect(response?.headers(), url).toHaveProperty("content-security-policy");
		await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

		expect(await page.evaluate(() => window.cspViolations), url).toEqual([]);
	}
	expect(policyWarnings).toEqual([]);
});
