export type TradeKey = string;
export type TradeDevice = "laptop" | "phone";

export interface TradeMockCard {
	title: string;
	text: string;
	urgent?: boolean;
}

export interface TradeMockItem {
	icon: string;
	title: string;
	text: string;
}

export interface TradeMockups {
	brand: string;
	accent: string;
	nav: string[];
	navCta: string;
	home: {
		pill: string;
		headline: string;
		lede: string;
		primary: string;
		secondary: string;
		trust: string[];
		cards: TradeMockCard[];
	};
	action: {
		alert: string;
		headline: string;
		lede: string;
		cta: string;
		items: TradeMockItem[];
	};
	quote: {
		headline: string;
		lede: string;
		steps: string[];
		types: TradeMockCard[];
		fields: string[];
		cta: string;
		sideTitle: string;
		sideText: string;
		sideCta: string;
	};
}

export interface TradeIntro {
	eyebrow: string;
	title: string;
	lead: string;
}

export interface TradeCta {
	label: string;
	url: string;
}

export interface TradeHero {
	eyebrow: string;
	titleLead: string;
	titleAccent: string;
	lead: string;
	primaryCta: TradeCta;
	secondaryCta: TradeCta;
	showWhatsapp: boolean;
	character: { src: string; width: number; height: number };
}

export interface TradeFeature {
	icon: string;
	title: string;
	text: string;
}

export interface TradeShowcaseItem {
	screen: string;
	device: TradeDevice;
	layout: "feature" | "half";
	title: string;
	caption: string;
}

export interface TradePhoneItem {
	screen: string;
	title: string;
	caption: string;
}

export interface TradeData {
	key: TradeKey;
	/** Slugs that resolve to this landing page (glc_<trade>_page_slugs) */
	slugs: string[];
	bodyClass: string[];
	urlLabel: string;
	screens: string[];
	/** Extra class on .glc-device (pubs/landscapers add glc-device--<trade>) */
	deviceClass: string;
	whatsappMessage: string;
	hero: TradeHero;
	fullService: TradeIntro & { points: string[]; screen: string };
	featuresIntro: TradeIntro;
	features: TradeFeature[];
	showcaseIntro: TradeIntro;
	showcase: TradeShowcaseItem[];
	showcasePhones: TradePhoneItem[];
	processIntro: TradeIntro;
	pricingIntro: TradeIntro;
	areas: TradeIntro & { places: string[] };
	studiesIntro: TradeIntro & { linkLabel: string; linkUrl: string };
	contact: TradeIntro & {
		asideTitle: string;
		asidePoints: string[];
		offerLabel: string;
		offerUrl: string;
		formLead: string;
	};
	/** Data-driven device mockups for specialist pages that do not ship custom screen components. */
	mockups?: TradeMockups;
}
