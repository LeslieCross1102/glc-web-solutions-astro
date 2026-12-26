import locationGroups from "../../generated/footer-locations.json";
import { trailingSlash } from "../../rendered";
import { specialistBySlug } from "./trades/specialists";

/** Services offered on every location page, with the page that describes each one. */
const SERVICES = [
	{ key: "website-design", name: "Website design and development", url: "/website-design-and-development/" },
	{ key: "seo-geo", name: "SEO and GEO (generative engine optimisation)", url: "/seo-and-geo-services/" },
	{ key: "paid-marketing", name: "Google and Meta paid ads management", url: "/digital-paid-marketing/" },
	{ key: "consultancy", name: "Digital and AI consultancy", url: "/digital-consultancy/" },
];

const hubs = locationGroups.filter((group) => group.url);
const hubUrls = new Set(hubs.map((hub) => hub.url));

/** Town pages without their own service markup (hub pages ship theirs in the rendered HTML), keyed by path. */
const towns = new Map<string, { town: string; hub: string | null }>();
for (const group of locationGroups) {
	for (const item of group.items) {
		if (!hubUrls.has(item.url)) towns.set(item.url, { town: item.label, hub: group.url ? group.name : null });
	}
}

const city = (name: string) => ({ "@type": "City", name });

const PACKAGES = [
	{ name: "Professional Basic website", price: "445", description: "Up to 5 pages, one-off price" },
	{ name: "Enterprise Plus website", price: "995", description: "Up to 10 pages, one-off price" },
	{ name: "Commerce Enterprise website", price: "3495", description: "Up to 20 pages, one-off price" },
	{ name: "Website hosting, updates and backups", price: "150", description: "Per year. First year included with every website package." },
];

/**
 * The only published business address. Consultations are remote, so this stays a
 * locality — no street or postcode is published on the site.
 */
export const businessAddress = {
	"@type": "PostalAddress" as const,
	addressLocality: "Gravesend",
	addressRegion: "Kent",
	addressCountry: "GB",
};

/** Plain-language form of `businessAddress`, for llms.txt and other prose. */
export function businessAddressText(): string {
	return `${businessAddress.addressLocality}, ${businessAddress.addressRegion}, United Kingdom`;
}

/**
 * The business as one entity. The @id matches the provider/publisher references in the
 * rendered WordPress markup, so every page's services resolve to it.
 */
function organization(origin: string) {
	return {
		"@type": "ProfessionalService",
		"@id": `${origin}/#organization`,
		name: "GLC Web Solutions",
		url: `${origin}/`,
		address: businessAddress,
		logo: { "@type": "ImageObject", url: `${origin}/glc/uploads/2020/10/glc-web-solutions-logo-2020-medium.png`, width: 800, height: 147 },
		image: `${origin}/glc/uploads/2020/10/glc-web-solutions-logo-2020-medium.png`,
		description:
			"Website design and development, SEO and GEO, Google and Meta paid ads management, and digital and AI consultancy for small businesses in Kent and South East London.",
		telephone: "+447958793388",
		email: "gareth@glcwebsolutions.co.uk",
		founder: {
			"@type": "Person",
			name: "Gareth Cross",
			jobTitle: "Founder",
			url: `${origin}/about/`,
			sameAs: ["https://www.linkedin.com/in/garethlcross/"],
		},
		sameAs: [
			"https://www.facebook.com/glcwebsolutions",
			"https://maps.app.goo.gl/qukgfjAo92RJCBXK6",
		],
		priceRange: "££",
		areaServed: [
			...hubs.map((hub) => city(hub.name)),
			{ "@type": "AdministrativeArea", name: "Kent" },
			{ "@type": "AdministrativeArea", name: "London" },
		],
		knowsAbout: [
			"Website design",
			"Website development",
			"WordPress",
			"Search engine optimisation (SEO)",
			"Generative engine optimisation (GEO)",
			"Local SEO",
			"Google Ads",
			"Meta Ads",
			"Digital marketing",
			"AI consultancy",
		],
		openingHoursSpecification: {
			"@type": "OpeningHoursSpecification",
			dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
			opens: "08:00",
			closes: "21:00",
		},
		hasOfferCatalog: {
			"@type": "OfferCatalog",
			name: "Digital services",
			itemListElement: [
				...SERVICES.map((service) => ({
					"@type": "Offer",
					itemOffered: { "@type": "Service", name: service.name, url: `${origin}${service.url}` },
				})),
				...PACKAGES.map((item) => ({
					"@type": "Offer",
					name: item.name,
					description: item.description,
					price: item.price,
					priceCurrency: "GBP",
					url: `${origin}/costs/`,
				})),
			],
		},
	};
}

function townServices(origin: string, path: string) {
	const page = towns.get(trailingSlash(path));
	if (!page) return [];
	const pageUrl = `${origin}${trailingSlash(path)}`;
	const areaServed = [city(page.town), ...(page.hub ? [city(page.hub)] : [])];
	return SERVICES.map((service) => ({
		"@type": "Service",
		"@id": `${pageUrl}#${service.key}`,
		name: `${service.name} in ${page.town}`,
		serviceType: service.name,
		url: `${origin}${service.url}`,
		provider: { "@id": `${origin}/#organization` },
		areaServed,
	}));
}

function specialistService(origin: string, path: string) {
	const leaf = trailingSlash(path).split("/").filter(Boolean).pop();
	const trade = leaf ? specialistBySlug(leaf) : undefined;
	if (!trade) return [];
	const pageUrl = `${origin}/services/${trade.slugs[0]}/`;
	return [
		{
			"@type": "Service",
			"@id": `${pageUrl}#service`,
			name: trade.hero.titleLead,
			serviceType: "Website design and development",
			url: pageUrl,
			provider: { "@id": `${origin}/#organization` },
			areaServed: [
				{ "@type": "AdministrativeArea", name: "London" },
				{ "@type": "AdministrativeArea", name: "Kent" },
				{ "@type": "AdministrativeArea", name: "South East England" },
			],
			description: trade.hero.lead,
		},
	];
}

/** JSON-LD graph for every page: the business, plus the four services on town pages. */
export function businessJsonLd(origin: string, path: string) {
	return {
		"@context": "https://schema.org",
		"@graph": [organization(origin), ...townServices(origin, path), ...specialistService(origin, path)],
	};
}
