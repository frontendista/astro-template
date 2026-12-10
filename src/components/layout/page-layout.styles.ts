import { colors } from "@frontendista/design-system/tokens.stylex";
import * as stylex from "@stylexjs/stylex";

export const styles = stylex.create({
	/** Dark by default, light with `prefers-color-scheme: light`. */
	page: {
		colorScheme: "dark light",
		backgroundColor: colors.background,
		color: colors.contentPrimary,
	},
	/** Visible only when it has the keyboard focus. */
	skipLink: {
		position: {
			default: "absolute",
			":focus": "fixed",
		},
		insetBlockStart: {
			default: null,
			":focus": "1rem",
		},
		insetInlineStart: {
			default: null,
			":focus": "1rem",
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
		backgroundColor: {
			default: null,
			":focus": colors.surface,
		},
	},
});
