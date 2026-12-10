import { defineMiddleware } from "astro:middleware";

import { assertIsLocale, baseLocale, setLocale } from "$/paraglide/runtime.js";

// The build renders one page at a time, so the global Paraglide locale does not leak.
export const onRequest = defineMiddleware(async (context, next) => {
	await setLocale(assertIsLocale(context.currentLocale ?? baseLocale), { reload: false });
	return next();
});
