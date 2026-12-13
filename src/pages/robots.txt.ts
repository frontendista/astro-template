import type { APIRoute } from "astro";

// Keep `Allow: /` for `noindex` pages: a crawler that cannot read a page does
// not see its `noindex`.
export const GET: APIRoute = ({ site }) => {
	if (!site) {
		throw new Error("Set `site` in astro.config.ts. robots.txt needs an absolute sitemap URL.");
	}
	const sitemap = new URL("sitemap-index.xml", site).href;
	return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
};
