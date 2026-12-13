import { defineConfig } from "oxlint";
import base from "@frontendista/config/oxlint";

// The shared rules are in `@frontendista/config`. Do not change them here.
// This file has only the rules that depend on the structure of this project.
// oxlint skips the files in .gitignore (for example, `.dist/` and `.astro/`).
export default defineConfig({
	extends: [base],
	overrides: [
		{
			// Build scripts run in Node.js, not in the browser. They write their
			// progress to the console.
			files: ["scripts/**"],
			env: {
				browser: false,
				node: true,
			},
			rules: { "no-console": "off" },
		},
	],
});
