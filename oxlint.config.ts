import { defineConfig } from "oxlint";
import base from "@frontendista/config/oxlint";

export default defineConfig({
	extends: [base],
	overrides: [
		{
			files: ["scripts/**"],
			env: {
				browser: false,
				node: true,
			},
			rules: { "no-console": "off" },
		},
	],
	ignorePatterns: [".dist/**", ".astro/**"],
});
