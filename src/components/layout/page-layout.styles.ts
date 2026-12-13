import { colors } from "@frontendista/design-system/tokens.stylex";
import * as stylex from "@stylexjs/stylex";

export const styles = stylex.create({
	/**
	 * The theme comes from `@frontendista/design-system/theme.css`: dark by
	 * default, light with `prefers-color-scheme: light`, or the theme that the
	 * user selects (`data-theme`, see `theme-switcher.astro`). Do not set
	 * `colorScheme` here: it can override `data-theme`.
	 */
	page: {
		backgroundColor: colors.background,
		color: colors.contentPrimary,
		// `DESIGN.md` of the design system does not specify a font yet.
		fontFamily:
			'ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"',
	},
	/**
	 * The viewport uses `viewport-fit=cover` (see `page-layout.astro`), so the
	 * page goes below the notch, the rounded corners, and the home indicator of a
	 * phone. This padding keeps the content in the safe area. The value is 0 on
	 * screens without these parts. The insets are physical, so the padding uses
	 * physical sides, also in right-to-left locales.
	 */
	body: {
		paddingTop: "env(safe-area-inset-top)",
		paddingRight: "env(safe-area-inset-right)",
		paddingBottom: "env(safe-area-inset-bottom)",
		paddingLeft: "env(safe-area-inset-left)",
	},
	/** Visible only when it has the keyboard focus. */
	skipLink: {
		position: {
			default: "absolute",
			":focus": "fixed",
		},
		insetBlockStart: {
			default: null,
			":focus": "0.5rem",
		},
		insetInlineStart: {
			default: null,
			":focus": "0.5rem",
		},
		zIndex: {
			default: null,
			":focus": 50,
		},
		width: {
			default: "1px",
			":focus": "auto",
		},
		height: {
			default: "1px",
			":focus": "auto",
		},
		margin: {
			default: "-1px",
			":focus": 0,
		},
		paddingBlock: {
			default: 0,
			":focus": "0.5rem",
		},
		paddingInline: {
			default: 0,
			":focus": "1rem",
		},
		overflow: {
			default: "hidden",
			":focus": "visible",
		},
		clipPath: {
			default: "inset(50%)",
			":focus": "none",
		},
		whiteSpace: {
			default: "nowrap",
			":focus": "normal",
		},
		borderWidth: 0,
		borderRadius: {
			default: null,
			":focus": "0.25rem",
		},
		backgroundColor: {
			default: null,
			":focus": colors.surface,
		},
	},
});
