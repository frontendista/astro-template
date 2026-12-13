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

/** A browser version in the format of Lightning CSS. */
function version(major: number, minor = 0) {
	return major * 65_536 + minor * 256;
}

/**
 * The oldest browsers of the site. The color tokens use `light-dark()`, and
 * `@frontendista/design-system/theme.css` selects the theme. These browsers
 * support `light-dark()`, so Lightning CSS keeps it. For older browsers, it
 * adds a polyfill that `data-theme` cannot control. Keep the same targets as
 * the design site of `@frontendista/design-system`.
 */
const targets = {
	chrome: version(123),
	edge: version(123),
	firefox: version(120),
	safari: version(17, 5),
	ios_saf: version(17, 5),
};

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
				// Vite minifies its CSS before the plugin adds the StyleX CSS.
				const lightningcssOptions = {
					minify: command === "build",
					targets,
				};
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
