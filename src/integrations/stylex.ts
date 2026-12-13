import stylexVite from "@stylexjs/unplugin/vite";
import type { AstroIntegration } from "astro";

/**
 * The design system exports TypeScript source with `stylex.defineVars`, so
 * the plugin must compile it. Vite must not pre-bundle it (`externalPackages`)
 * or load it without Vite in the server build (`ssr.noExternal`). The plugin
 * finds such packages through `<package>/package.json`, but the design system
 * does not export that file.
 */
const designSystem = "@frontendista/design-system";

/**
 * Compiles StyleX (`stylex.create` and the other compile-time functions) in
 * `.ts` and `.tsx` files. Do not call them in `.astro` files: the plugin does
 * not compile `.astro` files. `stylex.attrs` and `stylex.props` work at runtime,
 * so `.astro` files can use them with the styles from a `.ts` file.
 *
 * - `build`: the plugin adds the StyleX CSS to the CSS file of the build.
 * - `dev`: the plugin serves the CSS at `/virtual:stylex.css` (the page layout
 *   links it), and the runtime updates the CSS when a file changes.
 */
export function stylex(): AstroIntegration {
	return {
		name: "stylex",
		hooks: {
			"astro:config:setup": ({ command, updateConfig, injectScript }) => {
				// Vite minifies its CSS before the plugin adds the StyleX CSS. Without
				// `targets`, the plugin uses `browserslist` of package.json.
				const lightningcssOptions = { minify: command === "build" };
				updateConfig({
					vite: {
						plugins: [
							stylexVite({
								lightningcssOptions,
								externalPackages: [designSystem],
							}),
						],
						ssr: { noExternal: [designSystem] },
					},
				});
				if (command === "dev") {
					injectScript("page", 'import "virtual:stylex:runtime";');
				}
			},
		},
	};
}
