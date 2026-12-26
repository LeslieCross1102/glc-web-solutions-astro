import { tradeHref, tradeLabel } from "../data/glc/trades/catalog";
import { specialistSpecs } from "../data/glc/trades/specialists";
import stitchExamples from "../data/glc/trades/stitch-examples.json";

type DeviceKind = "laptop" | "tablet" | "phone";

interface TradeCard {
	href: string;
	title: string;
	excerpt: string;
	alt: string;
	src: string;
	width: number;
	height: number;
	device: DeviceKind;
	urlLabel: string;
}

const devices: Record<string, DeviceKind> = {
	electricians: "laptop",
	pubs: "phone",
	landscapers: "tablet",
	roofers: "laptop",
	builders: "tablet",
	carpenters: "phone",
	painters: "laptop",
	locksmiths: "phone",
	"pest-control": "tablet",
	cleaners: "phone",
	"window-cleaners": "laptop",
	removals: "tablet",
	"heating-engineers": "phone",
	"kitchen-fitters": "laptop",
	"bathroom-fitters": "tablet",
	"tree-surgeons": "laptop",
	driveways: "phone",
	solar: "tablet",
	dentists: "phone",
	physiotherapists: "laptop",
	"hair-salons": "tablet",
	"beauty-salons": "phone",
	restaurants: "laptop",
	accountants: "tablet",
	solicitors: "phone",
	"driving-instructors": "laptop",
	"estate-agents": "tablet",
	"dog-groomers": "phone",
};

const mockupSize: Record<DeviceKind, { width: number; height: number }> = {
	laptop: { width: 1280, height: 800 },
	tablet: { width: 820, height: 1024 },
	phone: { width: 500, height: 844 },
};

function mockupSrc(key: string, device: DeviceKind): string {
	if (device === "tablet") return `/glc/assets/images/trades/mockups/${key}-website-home-tablet.webp`;
	if (device === "phone") return `/glc/assets/images/trades/mockups/${key}-website-home-mobile.webp`;
	return `/glc/assets/images/trades/mockups/${key}-website-home.webp`;
}

function urlLabel(key: string): string {
	return (stitchExamples as Record<string, { urlLabel: string }>)[key]?.urlLabel ?? `${key}.co.uk`;
}

function mockupCard(key: string, href: string, title: string, excerpt: string): TradeCard {
	const device = devices[key] ?? "laptop";
	const size = mockupSize[device];
	return {
		href,
		title,
		excerpt,
		alt: `Example website design for ${title.toLowerCase()}`,
		src: mockupSrc(key, device),
		width: size.width,
		height: size.height,
		device,
		urlLabel: urlLabel(key),
	};
}

const existingCards: TradeCard[] = [
	mockupCard(
		"electricians",
		"/services/website-design-for-electricians/",
		"Electricians",
		"Call-outs, quotes and local search for NICEIC electricians.",
	),
	mockupCard(
		"pubs",
		"/services/website-design-for-pubs/",
		"Pubs",
		"Menus, events and bookings so you can stay behind the bar.",
	),
	mockupCard(
		"landscapers",
		"/services/website-design-for-landscape-gardeners/",
		"Landscape gardeners",
		"Galleries, estimators and consultations for garden businesses.",
	),
];

function sentence(value: string): string {
	const text = value.trim();
	if (!text) return "";
	return `${text[0]!.toUpperCase()}${text.slice(1)}.`;
}

function specialistCards(): TradeCard[] {
	return specialistSpecs.map((spec) => {
		const title = tradeLabel(spec.key);
		return mockupCard(spec.key, tradeHref(spec.key), title, sentence(spec.faqFocus));
	});
}

function deviceHtml(card: TradeCard): string {
	const img = `<img width="${card.width}" height="${card.height}" class="glc-home-blog-card__image" src="${escapeAttr(card.src)}" alt="${escapeAttr(card.alt)}" loading="lazy" decoding="async" />`;
	if (card.device === "laptop") {
		return `<span class="glc-device glc-device--laptop">
			<span class="glc-device__chrome">
				<span class="glc-device__dots" aria-hidden="true"><i></i><i></i><i></i></span>
				<span class="glc-device__url">${escapeText(card.urlLabel)}</span>
			</span>
			<span class="glc-device__screen">${img}</span>
		</span>`;
	}
	if (card.device === "tablet") {
		return `<span class="glc-device glc-device--tablet">
			<span class="glc-device__camera" aria-hidden="true"></span>
			<span class="glc-device__screen">${img}</span>
		</span>`;
	}
	return `<span class="glc-device glc-device--phone">
		<span class="glc-device__notch" aria-hidden="true"></span>
		<span class="glc-device__screen">${img}</span>
	</span>`;
}

function cardHtml(card: TradeCard): string {
	const href = escapeAttr(card.href);
	return `<article class="glc-home-blog-card glc-home-trades__card glc-home-trades__card--${card.device}" data-glc-carousel-card data-glc-device="${card.device}">
	<a class="glc-home-blog-card__media glc-home-trades__media" href="${href}">
		${deviceHtml(card)}
	</a>
	<div class="glc-home-blog-card__body">
		<span class="glc-eyebrow glc-eyebrow--micro">Website design for</span>
		<h3 class="glc-home-blog-card__title"><a href="${href}">${escapeText(card.title)}</a></h3>
		<p class="glc-home-blog-card__excerpt">${escapeText(card.excerpt)}</p>
		<a class="glc-home-blog-card__link" href="${href}">View this website design <span class="material-symbols-outlined" aria-hidden="true">north_east</span></a>
	</div>
</article>`;
}

/**
 * The homepage and location pages ship a frozen three-card trades carousel.
 * Replace that track with every business type that now has its own page.
 */
export function withTradeCarousel(html: string): string {
	const sectionStart = html.indexOf('id="glc-home-trades"');
	if (sectionStart < 0) return html;
	const sectionEnd = html.indexOf("</section>", sectionStart);
	if (sectionEnd < 0) return html;

	const section = html.slice(sectionStart, sectionEnd);
	const trackAttr = section.indexOf("data-glc-blog-track");
	if (trackAttr < 0) return html;
	const trackOpenEnd = section.indexOf(">", trackAttr);
	const articlesEnd = section.lastIndexOf("</article>");
	if (trackOpenEnd < 0 || articlesEnd < 0) return html;
	const trackClose = section.indexOf("</div>", articlesEnd);
	if (trackClose < 0) return html;

	const cards = [...existingCards, ...specialistCards()].map(cardHtml).join("\n");
	const updated = section.slice(0, trackOpenEnd + 1) + "\n" + cards + "\n" + section.slice(trackClose);
	return html.slice(0, sectionStart) + updated + html.slice(sectionEnd);
}

function escapeText(value: string): string {
	return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function escapeAttr(value: string): string {
	return escapeText(value).replaceAll('"', "&quot;");
}
