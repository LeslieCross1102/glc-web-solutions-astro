import manifest from "./stitch-examples.json";
import type { TradeData } from "./types";

interface StitchPage {
	id: string;
	title: string;
}

interface StitchExample {
	brand: string;
	urlLabel: string;
	homeTitle: string;
	pages: StitchPage[];
}

const examples = manifest as Record<string, StitchExample>;

export function stitchExample(key: string): StitchExample | undefined {
	return examples[key];
}

export function stitchScreenFile(key: string, device: string, screen: string): string | undefined {
	const example = examples[key];
	if (!example) return undefined;
	const file = device === "phone" && screen === "home" ? "home-mobile" : screen;
	return `/glc/examples/${key}/${file}.html`;
}

/** Point a trade landing page at its exported Stitch example site. */
export function applyStitchExample(trade: TradeData): TradeData {
	const example = examples[trade.key];
	if (!example) return trade;

	trade.urlLabel = example.urlLabel;
	trade.screens = ["home", ...example.pages.map((page) => page.id)];
	trade.deviceClass = [trade.deviceClass, "glc-device--stitch"].filter(Boolean).join(" ");
	trade.fullService.screen = example.pages[0]?.id ?? "home";
	trade.showcase = [
		{
			screen: "home",
			device: "laptop",
			layout: "feature",
			title: `${example.brand} homepage`,
			caption: `Desktop homepage of the ${example.brand} example site, with the mobile homepage overlapping.`,
		},
		...example.pages.map((page) => ({
			screen: page.id,
			device: "laptop" as const,
			layout: "half" as const,
			title: page.title,
			caption: `${page.title} page from the ${example.brand} example site.`,
		})),
	];
	trade.showcasePhones = [
		{
			screen: "home",
			title: "Homepage",
			caption: `Mobile homepage of the ${example.brand} example site.`,
		},
		...example.pages.map((page) => ({
			screen: page.id,
			title: page.title,
			caption: `${page.title} on a phone.`,
		})),
	];
	return trade;
}
