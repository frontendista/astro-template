export const site = {
	/**
	 * Browser UI and manifest colors. Keep them equal to `colors.background` of
	 * `@frontendista/design-system` (`palette.black`, and `palette.paper` with
	 * `prefers-color-scheme: light`). When the user selects a theme, `themeScript`
	 * of `@frontendista/design-system/theme` gives the browser UI the color of
	 * that theme (see `page-layout.astro`). The manifest has one color: the dark
	 * one, because dark is the default.
	 */
	themeColor: {
		dark: "#000000",
		light: "#faf8fa",
	},
};
