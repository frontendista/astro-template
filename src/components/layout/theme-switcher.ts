import {
	type ThemePreference,
	getThemePreference,
	setThemePreference,
	subscribeToThemePreference,
} from "@frontendista/design-system/theme";

function isThemePreference(value: string): value is ThemePreference {
	return value === "system" || value === "dark" || value === "light";
}

/**
 * Connects the options of `theme-switcher.astro`. The HTML selects "System":
 * the build does not know the saved theme. The inline script of
 * `page-layout.astro` shows the saved theme before the first paint, and this
 * code selects its option when the page loads.
 */
export function setupThemeSwitcher() {
	const options = [...document.querySelectorAll<HTMLInputElement>('input[name="theme"]')];
	const showPreference = () => {
		const preference = getThemePreference();
		for (const option of options) {
			option.checked = option.value === preference;
		}
	};

	showPreference();
	// Also when the user selects a theme in another tab.
	subscribeToThemePreference(showPreference);
	for (const option of options) {
		option.addEventListener("change", () => {
			if (isThemePreference(option.value)) {
				setThemePreference(option.value);
			}
		});
	}
}
