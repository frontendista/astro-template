import { defineConfig } from "oxfmt";
import config from "@frontendista/config/oxfmt";

export default defineConfig({
	...config,
	ignorePatterns: [...(config.ignorePatterns ?? []), ".dist/**", ".astro/**"],
	// Needs `@astrojs/compiler-rs`.
	astro: true,
});
