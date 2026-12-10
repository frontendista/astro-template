import { getRelativeLocaleUrl } from "astro:i18n";

import {
	type Locale,
	baseLocale,
	deLocalizeHref,
	getLocale,
	locales,
} from "$/paraglide/runtime.js";

/** `getStaticPaths` for pages in `src/pages/[...locale]/`. */
export function getLocaleStaticPaths() {
	return locales.map((locale) => ({
		params: { locale: locale === baseLocale ? undefined : locale },
	}));
}

/**
 * The page path without the locale prefix (`/cs/about` → `/about`). During the
 * build, `pathname` is the HTML file path (`/cs/about.html`, `/index.html`).
 */
export function getPagePath(pathname: string) {
	const path = pathname.replace(/\.html$/, "").replace(/(^|\/)index$/, "/");
	return deLocalizeHref(path).replace(/(.)\/$/, "$1");
}

export function localizePath(path: string, locale: Locale = getLocale()) {
	return getRelativeLocaleUrl(locale, path);
}
