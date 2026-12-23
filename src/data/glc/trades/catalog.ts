export const SPECIALIST_HUB_HREF = "/services/#glc-specialist-websites";

export type TradeGroupId = "trades" | "home" | "health" | "hospitality" | "professional";

export interface TradeLink {
	key: string;
	label: string;
	href: string;
	group: TradeGroupId;
}

export interface TradeGroup {
	id: TradeGroupId;
	title: string;
	anchor: string;
	keys: string[];
}

const labels: Record<string, string> = {
	electricians: "Electricians",
	pubs: "Pubs",
	landscapers: "Landscape gardeners",
	roofers: "Roofers",
	builders: "Builders",
	carpenters: "Carpenters and joiners",
	painters: "Painters and decorators",
	locksmiths: "Locksmiths",
	"pest-control": "Pest control",
	cleaners: "Cleaning companies",
	"window-cleaners": "Window cleaners",
	removals: "Removal companies",
	"heating-engineers": "Heating engineers",
	"kitchen-fitters": "Kitchen fitters",
	"bathroom-fitters": "Bathroom fitters",
	"tree-surgeons": "Tree surgeons",
	driveways: "Driveway contractors",
	solar: "Solar installers",
	dentists: "Dentists",
	physiotherapists: "Physiotherapists",
	"hair-salons": "Hair salons",
	"beauty-salons": "Beauty salons",
	restaurants: "Restaurants",
	accountants: "Accountants",
	solicitors: "Solicitors",
	"driving-instructors": "Driving instructors",
	"estate-agents": "Estate agents",
	"dog-groomers": "Dog groomers",
};

const hrefs: Record<string, string> = {
	electricians: "/services/website-design-for-electricians/",
	pubs: "/services/website-design-for-pubs/",
	landscapers: "/services/website-design-for-landscape-gardeners/",
	roofers: "/services/website-design-for-roofers/",
	builders: "/services/website-design-for-builders/",
	carpenters: "/services/website-design-for-carpenters/",
	painters: "/services/website-design-for-painters-and-decorators/",
	locksmiths: "/services/website-design-for-locksmiths/",
	"pest-control": "/services/website-design-for-pest-control/",
	cleaners: "/services/website-design-for-cleaning-companies/",
	"window-cleaners": "/services/website-design-for-window-cleaners/",
	removals: "/services/website-design-for-removal-companies/",
	"heating-engineers": "/services/website-design-for-heating-engineers/",
	"kitchen-fitters": "/services/website-design-for-kitchen-fitters/",
	"bathroom-fitters": "/services/website-design-for-bathroom-fitters/",
	"tree-surgeons": "/services/website-design-for-tree-surgeons/",
	driveways: "/services/website-design-for-driveway-contractors/",
	solar: "/services/website-design-for-solar-installers/",
	dentists: "/services/website-design-for-dentists/",
	physiotherapists: "/services/website-design-for-physiotherapists/",
	"hair-salons": "/services/website-design-for-hair-salons/",
	"beauty-salons": "/services/website-design-for-beauty-salons/",
	restaurants: "/services/website-design-for-restaurants/",
	accountants: "/services/website-design-for-accountants/",
	solicitors: "/services/website-design-for-solicitors/",
	"driving-instructors": "/services/website-design-for-driving-instructors/",
	"estate-agents": "/services/website-design-for-estate-agents/",
	"dog-groomers": "/services/website-design-for-dog-groomers/",
};

export const tradeGroups: TradeGroup[] = [
	{
		id: "trades",
		title: "Trades",
		anchor: "glc-specialist-trades",
		keys: [
			"electricians",
			"roofers",
			"builders",
			"carpenters",
			"painters",
			"heating-engineers",
			"kitchen-fitters",
			"bathroom-fitters",
			"driveways",
			"solar",
		],
	},
	{
		id: "home",
		title: "Home and outdoor",
		anchor: "glc-specialist-home",
		keys: [
			"landscapers",
			"tree-surgeons",
			"locksmiths",
			"pest-control",
			"cleaners",
			"window-cleaners",
			"removals",
		],
	},
	{
		id: "health",
		title: "Health and beauty",
		anchor: "glc-specialist-health",
		keys: ["dentists", "physiotherapists", "hair-salons", "beauty-salons"],
	},
	{
		id: "hospitality",
		title: "Hospitality",
		anchor: "glc-specialist-hospitality",
		keys: ["pubs", "restaurants"],
	},
	{
		id: "professional",
		title: "Professional and local",
		anchor: "glc-specialist-professional",
		keys: ["accountants", "solicitors", "driving-instructors", "estate-agents", "dog-groomers"],
	},
];

const groupByKey = new Map<string, TradeGroupId>(
	tradeGroups.flatMap((group) => group.keys.map((key) => [key, group.id] as const)),
);

export function tradeLabel(key: string): string {
	return labels[key] ?? key;
}

export function tradeHref(key: string): string {
	return hrefs[key] ?? `/services/website-design-for-${key}/`;
}

export function tradeLink(key: string): TradeLink {
	const group = groupByKey.get(key);
	if (!group) throw new Error(`Unknown trade key: ${key}`);
	return { key, label: tradeLabel(key), href: tradeHref(key), group };
}

export const tradeLinks: TradeLink[] = tradeGroups.flatMap((group) => group.keys.map(tradeLink));

export function groupedTradeLinks(): Array<TradeGroup & { items: TradeLink[] }> {
	return tradeGroups.map((group) => ({
		...group,
		items: group.keys.map(tradeLink),
	}));
}

export function relatedTradeLinks(key: string, limit = 10): TradeLink[] {
	const current = tradeLink(key);
	return tradeLinks.filter((item) => item.group === current.group && item.key !== key).slice(0, limit);
}
