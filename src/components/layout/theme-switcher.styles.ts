import * as stylex from "@stylexjs/stylex";

export const styles = stylex.create({
	group: {
		margin: 0,
		padding: 0,
		borderWidth: 0,
	},
	options: {
		display: "flex",
		flexWrap: "wrap",
		gap: "1rem",
	},
	option: {
		display: "inline-flex",
		alignItems: "center",
		gap: "0.375rem",
	},
});
