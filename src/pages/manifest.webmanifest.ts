import type { APIRoute } from "astro";

import manifest from "$/config/manifest.json";
import { site } from "$/config/site";
import { m } from "$/paraglide/messages.js";
import { type Locale, baseLocale, getTextDirection, locales } from "$/paraglide/runtime.js";

const fields = ["name", "short_name", "description"] as const;

type Field = (typeof fields)[number];

interface LocalizedValue {
	value: string;
	lang: string;
	dir: string;
}

function translate(locale: Locale): Record<Field, string> {
	return {
		name: m.site_name({}, { locale }),
		short_name: m.site_short_name({}, { locale }),
		description: m.site_description({}, { locale }),
	};
}

/** `src/config/manifest.json`, with the translated fields in `<field>_localized`. */
function createWebManifest() {
	const base = translate(baseLocale);
	const localized: Record<`${Field}_localized`, Record<string, LocalizedValue>> = {
		name_localized: {},
		short_name_localized: {},
		description_localized: {},
	};
	for (const locale of locales) {
		if (locale === baseLocale) {
			continue;
		}
		const values = translate(locale);
		for (const field of fields) {
			// A message without a translation has the text of the base locale.
			if (values[field] !== base[field]) {
				localized[`${field}_localized`][locale] = {
					value: values[field],
					lang: locale,
					dir: getTextDirection(locale),
				};
			}
		}
	}

	return {
		...base,
		lang: baseLocale,
		dir: getTextDirection(baseLocale),
		...manifest,
		theme_color: site.themeColor.dark,
		background_color: site.themeColor.dark,
		...localized,
	};
}

export const GET: APIRoute = () =>
	Response.json(createWebManifest(), {
		headers: { "Content-Type": "application/manifest+json" },
	});
