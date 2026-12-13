import { getAbsoluteLocaleUrl } from "astro:i18n";

import { isIndexable } from "$/config/origin";
import { m } from "$/paraglide/messages.js";
import { type Locale, baseLocale, getLocale, locales } from "$/paraglide/runtime.js";

/** `en` → `en_US`, `cs` → `cs_CZ`. */
function getOpenGraphLocale(locale: Locale) {
	const { language, region } = new Intl.Locale(locale).maximize();
	return region ? `${language}_${region}` : language;
}

interface SeoOptions {
	noindex?: boolean;
	/** The locales that have a translation of the page. Must contain the current locale. */
	translations?: readonly Locale[] | undefined;
}

/**
 * The SEO tags of a page in the current locale. `path` has no locale prefix.
 * `noindex` pages get no URLs. The home page also gets `WebSite` JSON-LD, which
 * Google uses for the site name.
 */
export function getSeoTags(
	path: string,
	{ noindex = false, translations = locales }: SeoOptions = {},
) {
	const locale = getLocale();
	if (!translations.includes(locale)) {
		throw new Error(`The page "${path}" has no translation in the current locale "${locale}".`);
	}
	// `URL` writes the root as `https://example.com/`, as the sitemap does.
	const url = (target: Locale) => new URL(getAbsoluteLocaleUrl(target, path)).href;
	const ogLocale = getOpenGraphLocale(locale);

	// A `noindex` page (for example, the 404 page) has no URLs, so it also has no
	// other locales.
	if (noindex) {
		return {
			ogLocale,
			ogLocaleAlternates: [],
			noindex,
			canonical: undefined,
			alternates: [],
			jsonLd: undefined,
		};
	}

	const ogLocaleAlternates = translations
		.filter((target) => target !== locale)
		.map((target) => getOpenGraphLocale(target));
	const canonical = url(locale);
	const alternates =
		translations.length > 1
			? [
					...translations.map((target) => ({
						hreflang: target,
						href: url(target),
					})),
					...(translations.includes(baseLocale)
						? [
								{
									hreflang: "x-default",
									href: url(baseLocale),
								},
							]
						: []),
				]
			: [];
	// Escape `<`, so that a translated name cannot close the `<script>` element.
	const jsonLd =
		path === "/"
			? JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebSite",
					name: m.site_name(),
					url: canonical,
					inLanguage: locale,
				}).replaceAll("<", "\\u003c")
			: undefined;

	return {
		ogLocale,
		ogLocaleAlternates,
		noindex: !isIndexable,
		canonical,
		alternates,
		jsonLd,
	};
}
