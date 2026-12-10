import { colors } from "@frontendista/design-system/tokens.stylex";
import * as stylex from "@stylexjs/stylex";

export const link = stylex.create({
	/** A link in text. The reset keeps the underline. */
	base: {
		color: colors.accentContent,
		outlineColor: colors.focusRing,
		outlineOffset: "2px",
		outlineStyle: {
			default: null,
			":focus-visible": "solid",
		},
		outlineWidth: "2px",
	},
});
