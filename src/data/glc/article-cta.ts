export interface ArticleCta {
	href: string;
	anchor: string;
	heading: string;
	text: string;
}

const SEO: ArticleCta = {
	href: "/seo-and-geo-services/",
	anchor: "SEO and GEO services in Kent",
	heading: "Need the rankings checked properly?",
	text: "If this change affects how customers find you, the next step is a clear look at Search Console, the site and the pages that should be earning enquiries.",
};

const ADS: ArticleCta = {
	href: "/digital-paid-marketing/",
	anchor: "Google and Meta ads management",
	heading: "Need paid traffic you can still measure?",
	text: "When a platform changes who can add a link, or what a click costs, the campaign and the landing page both need to be checked against real enquiries.",
};

const WEB: ArticleCta = {
	href: "/website-design-and-development/",
	anchor: "website design and development",
	heading: "Need the site itself put right?",
	text: "Warnings, indexing problems and tracking gaps often start with the website. A clear, maintained site is the base that search and ads both rely on.",
};

/** Contextual service CTAs for articles that already rank and should pass visitors to a service page. */
export const ARTICLE_CTAS: Record<string, ArticleCta> = {
	"facebook-charging-for-link-posts": ADS,
	"google-rank-trackers-showing-false-drops": SEO,
	"chatgpt-ads-complete-guide-for-uk-advertisers-2026": ADS,
	"googles-august-spam-update-hit-harder-than-usual": SEO,
	"google-core-update-finished-what-to-check": SEO,
	"google-spam-update-finished-what-to-do": SEO,
	"only-homepage-indexed-on-google": SEO,
	"chrome-warning-before-http-websites": WEB,
	"instagram-linked-reels-ending": ADS,
	"threads-removed-link-clicks-how-to-track-traffic-now": SEO,
};

export const RELATED_SERVICES = [
	{
		href: "/website-design-and-development/",
		anchor: "Website design and development",
		text: "Bespoke sites for sole traders and small businesses.",
	},
	{
		href: "/seo-and-geo-services/",
		anchor: "SEO and GEO services in Kent",
		text: "Visibility on Google and in AI answers, walked through one to one.",
	},
	{
		href: "/digital-paid-marketing/",
		anchor: "Google and Meta ads management",
		text: "Paid campaigns when a business needs enquiries faster.",
	},
	{
		href: "/digital-consultancy/",
		anchor: "Digital and AI consultancy",
		text: "One conversation and a clear next step.",
	},
] as const;

export function articleCtaFor(slug: string | null | undefined): ArticleCta | null {
	if (!slug) return null;
	return ARTICLE_CTAS[slug.replace(/^\/+|\/+$/g, "")] ?? null;
}
