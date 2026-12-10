import inlang from "#inlang" with { type: "json" };

import type { Locale } from "$/paraglide/runtime.js";

export const localeNames: Record<Locale, string> = {
	en: "English",
	cs: "Čeština",
	he: "עברית",
};

// For `astro.config.ts` only. The app uses the typed exports of `$/paraglide/runtime.js`.
export const localeCodes = inlang.locales;
export const defaultLocale = inlang.baseLocale;
