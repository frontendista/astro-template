import { defineConfig } from "oxfmt";
import config from "@frontendista/config/oxfmt";

// The shared format rules are in `@frontendista/config`. Do not change them here.
// oxfmt skips the files in .gitignore (for example, `.dist/` and `.astro/`).
export default defineConfig({
	...config,
	// Needs `@astrojs/compiler-rs`.
	astro: true,
});
