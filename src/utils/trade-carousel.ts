import { tradeHref, tradeLabel } from "../data/glc/trades/catalog";
import { specialistSpecs } from "../data/glc/trades/specialists";

type DeviceKind = "laptop" | "tablet" | "phone" | "mixed";

interface TradeCard {
	href: string;
	title: string;
	excerpt: string;
	alt: string;
	src: string;
	width: number;
	height: number;
	device: DeviceKind;
}

const devices: Record<string, DeviceKind> = {
	electricians: "mixed",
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
	removals: "mixed",
	"heating-engineers": "phone",
	"kitchen-fitters": "laptop",
	"bathroom-fitters": "tablet",
	"tree-surgeons": "mixed",
	driveways: "phone",
	solar: "tablet",
	dentists: "phone",
	physiotherapists: "laptop",
	"hair-salons": "tablet",
	"beauty-salons": "phone",
	restaurants: "mixed",
	accountants: "tablet",
	solicitors: "phone",
	"driving-instructors": "laptop",
	"estate-agents": "tablet",
	"dog-groomers": "mixed",
};

const SHOT_WIDTH = 1120;
const SHOT_HEIGHT = 896;

function mockupSrc(key: string, device: DeviceKind): string {
	return `/glc/assets/images/trades/mockups/devices/${key}-${device}.webp`;
}

function deviceAlt(title: string, device: DeviceKind): string {
	const name = title.toLowerCase();
	if (device === "laptop") return `Example website design for ${name} on a laptop`;
	if (device === "tablet") return `Example website design for ${name} on a tablet`;
	if (device === "phone") return `Example website design for ${name} on a phone`;
	return `Example website design for ${name} on laptop, tablet and phone`;
}

function mockupCard(key: string, href: string, title: string, excerpt: string): TradeCard {
	const device = devices[key] ?? "laptop";
	return {
		href,
		title,
		excerpt,
		alt: deviceAlt(title, device),
		src: mockupSrc(key, device),
		width: SHOT_WIDTH,
		height: SHOT_HEIGHT,
		device,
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

function cardHtml(card: TradeCard): string {
	const href = escapeAttr(card.href);
	return `<article class="glc-home-blog-card glc-home-trades__card glc-home-trades__card--${card.device}" data-glc-carousel-card data-glc-device="${card.device}">
	<a class="glc-home-blog-card__media glc-home-trades__media" href="${href}">
		<img width="${card.width}" height="${card.height}" class="glc-home-blog-card__image" src="${escapeAttr(card.src)}" alt="${escapeAttr(card.alt)}" loading="lazy" decoding="async" />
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
