import type { APIRoute } from "astro";
import { getTaxonomyTerms } from "emdash";

type Term = Awaited<ReturnType<typeof getTaxonomyTerms>>[number];

function flatten(terms: Term[]): Term[] {
	return terms.flatMap((term) => [term, ...flatten(term.children ?? [])]);
}

/** Category topic archives that have posts, including dedicated pages for topics with more than four posts. */
export const GET: APIRoute = async ({ site }) => {
	const base = site ?? new URL("https://glcwebsolutions.co.uk");
	const slugs = new Set(
		flatten(await getTaxonomyTerms("category"))
			.filter((term) => (term.count ?? 0) > 0)
			.map((term) => term.slug),
	);
	const entries = [...slugs]
		.sort()
		.map(
			(slug) =>
				`  <url>\n    <loc>${new URL(`/category/${encodeURIComponent(slug)}/`, base).href}</loc>\n  </url>`,
		);

	return new Response(
		[
			'<?xml version="1.0" encoding="UTF-8"?>',
			'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
			...entries,
			"</urlset>",
		].join("\n"),
		{
			headers: {
				"Content-Type": "application/xml; charset=utf-8",
				"Cache-Control": "public, max-age=3600",
			},
		},
	);
};
