export interface ResultMetric {
	metric: string;
	before?: string;
	after: string;
	period: string;
	source: string;
}

export interface CaseResult {
	permission: boolean;
	title: string;
	summary: string;
	metrics: ResultMetric[];
}

const SOURCE = "Google Search Console";

export const caseResults: Record<string, CaseResult> = {
	"/website-design-for-plumbers/": {
		permission: true,
		title: "Talis Heating Solutions",
		summary:
			"UK Google search figures for the Talis Heating Solutions website. The later period is compared with the earlier one. These figures do not show that the website alone caused the change.",
		metrics: [
			{
				metric: "Clicks",
				before: "207",
				after: "311",
				period: "Before: 27 June to 24 September 2026. After: 25 September to 23 December 2026.",
				source: SOURCE,
			},
			{
				metric: "Times shown",
				before: "31,451",
				after: "100,228",
				period: "Before: 27 June to 24 September 2026. After: 25 September to 23 December 2026.",
				source: SOURCE,
			},
			{
				metric: 'Clicks from "heating solutions surbiton"',
				before: "0",
				after: "23",
				period: "Before: 27 June to 24 September 2026. After: 25 September to 23 December 2026.",
				source: SOURCE,
			},
			{
				metric: 'Times shown for "boiler installation surbiton"',
				before: "63",
				after: "213",
				period: "Before: 27 June to 24 September 2026. After: 25 September to 23 December 2026.",
				source: SOURCE,
			},
			{
				metric: "Clicks from Google AI results",
				after: "34",
				period: "25 September to 23 December 2026.",
				source: SOURCE,
			},
		],
	},
	"/website-design-for-staircase-specialists/": {
		permission: true,
		title: "Bliss Stairs",
		summary:
			"Google first showed the new Bliss Stairs website in August 2026, so these figures cover the launch period rather than a before-and-after comparison. Many clicks came from people searching for the old name, Bliss Joinery.",
		metrics: [
			{
				metric: "UK Google clicks",
				after: "131",
				period: "24 August to 23 December 2026.",
				source: SOURCE,
			},
			{
				metric: "Times shown",
				after: "13,424",
				period: "24 August to 23 December 2026.",
				source: SOURCE,
			},
			{
				metric: 'Average position for "staircase manufacturers near me"',
				after: "3.1",
				period: "25 September to 23 December 2026.",
				source: SOURCE,
			},
		],
	},
};

export const proofSummaries: CaseResult[] = [
	caseResults["/website-design-for-plumbers/"]!,
	caseResults["/website-design-for-staircase-specialists/"]!,
];

export function resultsFor(path: string): CaseResult | null {
	const normalised = path.endsWith("/") ? path : `${path}/`;
	return caseResults[normalised] ?? null;
}

export function showProofSummary(path: string): boolean {
	const normalised = path.endsWith("/") ? path : `${path}/`;
	return normalised === "/our-work/";
}
