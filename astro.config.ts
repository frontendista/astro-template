import sitemap from "@astrojs/sitemap";
import solid from "@astrojs/solid-js";
import { paraglideVitePlugin } from "@inlang/paraglide-js";
import { defineConfig } from "astro/config";
import browserslistToEsbuild from "browserslist-to-esbuild";

import { defaultLocale, localeCodes } from "./src/config/i18n";
import { developmentOrigin, siteOrigin } from "./src/config/origin";
import { buildDirs } from "./src/integrations/build-dirs";
import { localServer } from "./src/integrations/local-server";
import { stylex } from "./src/integrations/stylex";
import vercel from "./vercel.json" with { type: "json" };

// Hashed build assets. `vercel.json` caches `/assets/(.*)` as immutable, so keep
// the two in sync, and do not put files without a hash in `public/assets/`.
const assetsDir = "assets";

export default defineConfig({
	site: siteOrigin,
	output: "static",
	// `/cs/about`, not `/cs/about/`. Vercel matches this with `cleanUrls`.
	trailingSlash: "never",
	build: {
		format: "file",
		assets: assetsDir,
	},
	i18n: {
		locales: localeCodes,
		defaultLocale,
		routing: {
			prefixDefaultLocale: false,
		},
	},
	integrations: [
		buildDirs({ vercelOutputDirectory: vercel.outputDirectory }),
		solid(),
		stylex(),
		localServer({
			origin: developmentOrigin,
			headerRules: vercel.headers,
		}),
		sitemap({
			i18n: {
				defaultLocale,
				locales: Object.fromEntries(localeCodes.map((locale) => [locale, locale])),
			},
		}),
	],
	vite: {
		build: {
			// The supported browsers: `browserslist` in package.json. The StyleX plugin
			// reads it itself. Vite does not, so convert it for the CSS that Vite
			// minifies (for example, the reset and the theme of the design system).
			cssTarget: browserslistToEsbuild(),
			// Do not inline assets as `data:` URLs: the CSP blocks `data:` fonts and scripts.
			assetsInlineLimit: 0,
			rolldownOptions: {
				output: {
					// All environments: the prerender build writes the page CSS.
					assetFileNames: `${assetsDir}/[hash][extname]`,
				},
			},
		},
		environments: {
			client: {
				build: {
					rolldownOptions: {
						output: {
							entryFileNames: `${assetsDir}/[hash].js`,
							chunkFileNames: `${assetsDir}/[hash].js`,
							assetFileNames: `${assetsDir}/[hash][extname]`,
						},
					},
				},
			},
		},
		plugins: [
			paraglideVitePlugin({
				project: "./project.inlang",
				outdir: "./src/paraglide",
				strategy: ["url", "globalVariable", "baseLocale"],
			}),
		],
	},
});
