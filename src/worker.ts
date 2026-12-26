import handler, { createScheduledHandler, PluginBridge } from "@emdash-cms/cloudflare/worker";

import { specialistList } from "./data/glc/trades/specialists";
import locationGroups from "./generated/footer-locations.json";
import manifest from "./rendered/manifest.json";
import {
	CANONICAL_HOST,
	CANONICAL_ORIGIN,
	isPublicSiteHost,
	withTrailingSlash,
} from "./utils/canonical";

export { PluginBridge };

const EDGE = "Cloudflare-CDN-Cache-Control";
/** Statuses that may sit briefly at the edge; newly published content can't be tag-purged into them. */
const SHORT_EDGE_STATUSES = new Set([301, 308, 404, 410]);

/** Yoast sitemap paths submitted to Google Search Console, served from EmDash's per-collection sitemaps. */
const SITEMAP_ALIASES: Record<string, string> = {
	"/page-sitemap.xml": "/sitemap-pages.xml",
	"/post-sitemap.xml": "/sitemap-posts.xml",
};
/** Permanent redirects WordPress served; their EmDash pages stay editable but are never public. */
const REDIRECTS = new Map<string, string>([
	["/sitemap_index.xml", "/sitemap.xml"],
	["/what-we-do", "/services/"],
	["/what-we-do/", "/services/"],
	["/posts", "/all-posts/"],
	["/posts/", "/all-posts/"],
]);
/** Towns kept as their own page and rewritten with local content. */
const GROWTH_TOWNS = new Set([
	"Orpington", "West Wickham", "Biggin Hill", "Blackheath", "Eltham",
	"Sidcup", "Beckenham", "Chislehurst", "Chatham", "Gillingham",
]);
/** Groups whose remaining near-identical pages now live on the main area page. */
const RETIRED_GROUPS = new Set(["gravesend", "dartford", "rochester", "sevenoaks", "swanley", "other"]);
const HUB_URLS = new Set(locationGroups.flatMap((group) => (group.url ? [group.url] : [])));

for (const group of locationGroups) {
	if (!RETIRED_GROUPS.has(group.key)) continue;
	for (const item of group.items) {
		if (HUB_URLS.has(item.url) || GROWTH_TOWNS.has(item.label)) continue;
		REDIRECTS.set(item.url, group.url ?? "/services/");
	}
}
/** Catalogue page used to build location layouts. Keep it reachable, but out of the index. */
const NOINDEX_PATHS = new Set(["/glc-location-page-blocks/", "/glc-location-page-blocks"]);
/** EmDash entry that renders at "/". */
const HOME_SLUG = "home-1";
/**
 * WordPress permalink for each entry slug (e.g. /services/<slug>/), so sitemap URLs match the
 * canonicals Google already indexes. Entries created after the import fall back to /<slug>/.
 */
const WP_PATHS = new Map<string, string>([[HOME_SLUG, "/"]]);
for (const [path, page] of Object.entries(manifest)) {
	if (path !== "/" && (page.kind === "page" || page.kind === "post")) {
		WP_PATHS.set(path.split("/").filter(Boolean).pop()!, path);
	}
}
/** Specialist trade pages are published at /services/<slug>/, matching the existing trade landings. */
const SPECIALIST_PATHS = new Map<string, string>();
for (const trade of specialistList) {
	const canonical = `/services/${trade.slugs[0]}/`;
	WP_PATHS.set(trade.slugs[0]!, canonical);
	for (const slug of trade.slugs) {
		SPECIALIST_PATHS.set(`/${slug}`, canonical);
		SPECIALIST_PATHS.set(`/${slug}/`, canonical);
	}
}
/** The blog, category and tag listings show every post on one page, so WordPress's page 2+ URLs go to page 1. */
const PAGED_LISTING = /^\/(all-posts|category\/[^/]+|tag\/[^/]+)\/page\/\d+\/?$/;
/** One public address for each category and tag. The slash form is the canonical. */
const TAXONOMY_CANONICAL = /^\/(category|tag)\/([^/]+)\/{0,}$/;
/** Old EmDash collection prefixes. Public posts and pages live at the root permalink. */
const POSTS_PREFIX = /^\/posts\/([^/]+)\/?$/;
const PAGES_PREFIX = /^\/pages\/([^/]+)\/?$/;
const URL_ENTRY = /<url>[\s\S]*?<\/url>/g;
/** Entry URLs only; `<image:loc>` is left alone. */
const ENTRY_LOC = /<loc>(https?:\/\/[^/<]+)\/([^<]*?)\/?<\/loc>/g;
const LOC_PATH = /<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/;

async function serveSitemapAlias(
	request: Request,
	target: string,
	env: unknown,
	ctx: ExecutionContext,
): Promise<Response> {
	const response = await handler.fetch!(new Request(new URL(target, request.url), request), env, ctx);
	if (!response.ok) return response;
	const xml = (await response.text()).replace(URL_ENTRY, (entry: string) => {
		const rewritten = entry.replace(ENTRY_LOC, (_: string, _origin: string, slug: string) => {
			const leaf = slug.split("/").pop() ?? "";
			return `<loc>${CANONICAL_ORIGIN}${WP_PATHS.get(leaf) ?? `/${slug}/`}</loc>`;
		});
		const path = rewritten.match(LOC_PATH)?.[1];
		if (path && (REDIRECTS.has(path) || NOINDEX_PATHS.has(path))) return "";
		return rewritten.replaceAll("https://www.glcwebsolutions.co.uk", CANONICAL_ORIGIN);
	});
	const headers = new Headers(response.headers);
	headers.delete("Content-Length");
	return new Response(xml, { status: response.status, headers });
}

/**
 * Workers Cache stores responses without Cache-Control for up to 2 hours, so every
 * response leaves here with an explicit policy:
 * - pages that opted into the route cache keep their edge TTL (short for 404s/redirects);
 * - responses a route marked public (robots, sitemap, feed, media) cache per Cache-Control;
 * - everything else stays out of the shared cache.
 */
function withCachePolicy(response: Response): Response {
	const { status } = response;
	const cacheControl = response.headers.get("Cache-Control") ?? "";
	const edge = response.headers.get(EDGE);
	// The adapter marks responses without route-cache options "no-store" at the edge
	const routeCached = !!edge && !/no-store|private/i.test(edge);
	let nextEdge = edge;
	let nextCacheControl = cacheControl;

	if (/private|no-store/i.test(cacheControl)) {
		nextEdge = "no-store";
	} else if (routeCached) {
		if (status !== 200) nextEdge = SHORT_EDGE_STATUSES.has(status) ? "public, max-age=300" : "no-store";
		nextCacheControl ||= "public, max-age=0, must-revalidate";
	} else if (status === 200 && /\bpublic\b/i.test(cacheControl)) {
		nextEdge = null;
	} else {
		nextEdge = "no-store";
		nextCacheControl ||= "private, no-store";
	}
	if (nextEdge === edge && nextCacheControl === cacheControl) return response;

	const headers = new Headers(response.headers);
	if (nextEdge) headers.set(EDGE, nextEdge);
	else headers.delete(EDGE);
	headers.set("Cache-Control", nextCacheControl);
	return new Response(response.body, { status, statusText: response.statusText, headers });
}

function canonicalPath(pathname: string): string {
	const specialist = SPECIALIST_PATHS.get(pathname) ?? SPECIALIST_PATHS.get(withTrailingSlash(pathname));
	if (specialist) return specialist;

	const posts = pathname.match(POSTS_PREFIX)?.[1];
	if (posts) {
		return SPECIALIST_PATHS.get(`/${posts}/`) ?? `/${posts}/`;
	}
	const pages = pathname.match(PAGES_PREFIX)?.[1];
	if (pages) {
		if (pages === HOME_SLUG) return "/";
		return SPECIALIST_PATHS.get(`/${pages}/`) ?? `/${pages}/`;
	}

	const listing = pathname.match(PAGED_LISTING)?.[1];
	if (listing) return `/${listing}/`;
	const taxonomy = pathname.match(TAXONOMY_CANONICAL);
	if (taxonomy) return `/${taxonomy[1]}/${taxonomy[2]}/`;

	const mapped = REDIRECTS.get(pathname) ?? REDIRECTS.get(withTrailingSlash(pathname));
	if (mapped) return mapped;
	return withTrailingSlash(pathname);
}

function canonicalRedirect(request: Request): Response | null {
	const url = new URL(request.url);
	const nextPath = canonicalPath(url.pathname);
	const publicHost = isPublicSiteHost(url.hostname);
	const nextHost = publicHost ? CANONICAL_HOST : url.hostname;
	const nextProtocol = publicHost ? "https:" : url.protocol;
	if (nextPath === url.pathname && nextHost === url.hostname && nextProtocol === url.protocol) {
		return null;
	}
	const dest = new URL(url.href);
	dest.protocol = nextProtocol;
	dest.hostname = nextHost;
	dest.pathname = nextPath;
	return withCachePolicy(Response.redirect(dest.href, 301));
}

async function rewritePublicHtml(response: Response): Promise<Response> {
	const type = response.headers.get("Content-Type") ?? "";
	if (response.status !== 200 || !type.includes("text/html")) return response;
	const html = await response.text();
	const rewritten = html
		.replace(/href="\/posts\/([^"?#]+)\/?"/g, 'href="/$1/"')
		.replace(/href="\/posts\/?"/g, 'href="/all-posts/"')
		.replace(/href="\/pages\/([^"?#]+)\/?"/g, 'href="/$1/"')
		.replace(/href="\/(category|tag)\/([^"?#/]+)\/{0,}"/g, 'href="/$1/$2/"');
	const headers = new Headers(response.headers);
	headers.delete("Content-Length");
	return new Response(rewritten, { status: response.status, statusText: response.statusText, headers });
}

function patchRobots(text: string): string {
	const allowMedia = "Allow: /_emdash/api/media/";
	let body = text;
	if (!body.includes(allowMedia)) {
		body = body.replace("Disallow: /_emdash/", `${allowMedia}\nDisallow: /_emdash/`);
	}
	const sitemap = `Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`;
	if (!body.includes(sitemap)) {
		body = `${body.trimEnd()}\n\n${sitemap}\n`;
	}
	const llms = `${CANONICAL_ORIGIN}/llms.txt`;
	if (!body.includes(llms)) {
		body = `${body.trimEnd()}\n\n# ${llms}\n`;
	}
	return body;
}

export default {
	...handler,
	async fetch(request, env, ctx) {
		const redirect = canonicalRedirect(request);
		if (redirect) return redirect;

		const { pathname } = new URL(request.url);
		const alias = SITEMAP_ALIASES[pathname];
		if (alias) return withCachePolicy(await serveSitemapAlias(request, alias, env, ctx));
		const response = await rewritePublicHtml(withCachePolicy(await handler.fetch!(request, env, ctx)));
		if (pathname !== "/robots.txt" || !response.ok) return response;
		const headers = new Headers(response.headers);
		headers.delete("Content-Length");
		return new Response(patchRobots(await response.text()), { status: response.status, headers });
	},
	scheduled: createScheduledHandler(),
} satisfies ExportedHandler;
