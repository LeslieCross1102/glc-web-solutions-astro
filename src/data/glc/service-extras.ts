export interface ServiceArticleLink {
	href: string;
	anchor: string;
}

export interface ServiceExtras {
	articles: ServiceArticleLink[];
}

export const SERVICE_EXTRAS: Record<string, ServiceExtras> = {
	"/seo-and-geo-services/": {
		articles: [
			{
				href: "/google-rank-trackers-showing-false-drops/",
				anchor: "Why a rank tracker can show a Google drop that never happened",
			},
			{
				href: "/only-homepage-indexed-on-google/",
				anchor: "What to check when only the homepage is indexed",
			},
			{
				href: "/google-core-update-finished-what-to-check/",
				anchor: "What to check after a Google core update",
			},
			{
				href: "/google-spam-update-finished-what-to-do/",
				anchor: "What to do after a Google spam update",
			},
		],
	},
	"/services/website-design-and-development-services-in-gravesend/": {
		articles: [
			{
				href: "/chrome-warning-before-http-websites/",
				anchor: "Chrome’s warning before HTTP websites",
			},
			{
				href: "/only-homepage-indexed-on-google/",
				anchor: "Only the homepage indexed on Google",
			},
			{
				href: "/facebook-charging-for-link-posts/",
				anchor: "Facebook charging for link posts",
			},
			{
				href: "/google-rank-trackers-showing-false-drops/",
				anchor: "How to check a reported rankings drop",
			},
		],
	},
};

export function serviceExtrasFor(path: string): ServiceExtras | null {
	const normalised = path.endsWith("/") ? path : `${path}/`;
	return SERVICE_EXTRAS[normalised] ?? null;
}
