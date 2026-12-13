import { colors } from "@frontendista/design-system/tokens.stylex";
import * as stylex from "@stylexjs/stylex";

export const styles = stylex.create({
	/**
	 * The theme comes from `@frontendista/design-system/theme.css`: dark by
	 * default, light with `prefers-color-scheme: light`. Do not set
	 * `colorScheme` here: it can override `data-theme`.
	 */
	page: {
		backgroundColor: colors.background,
		color: colors.contentPrimary,
		// `DESIGN.md` of the design system does not specify a font yet.
		fontFamily:
			'ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"',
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
