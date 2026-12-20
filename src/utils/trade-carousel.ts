import { specialistSpecs } from "../data/glc/trades/specialists";

const CARD_SIZES = "(max-width: 480px) 59vw, (max-width: 800px) 252px, (max-width: 1100px) 284px, 343px";

const labels: Record<string, string> = {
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

const alts: Record<string, string> = {
	roofers: "Roofer replacing clay tiles on a house roof",
	builders: "Builder laying bricks on a house extension",
	carpenters: "Carpenter planing oak in a workshop",
	painters: "Decorator rolling paint onto a wall",
	locksmiths: "Locksmith fitting a brass deadlock",
	"pest-control": "Pest control technician inspecting eaves with a torch",
	cleaners: "Cleaner wiping an office window",
	"window-cleaners": "Window cleaner using a water-fed pole",
	removals: "Movers carrying a sofa to a removal van",
	"heating-engineers": "Heating engineer servicing a boiler",
	"kitchen-fitters": "Kitchen fitter installing shaker cabinets",
	"bathroom-fitters": "Bathroom fitter tiling a shower wall",
	"tree-surgeons": "Tree surgeon pruning an oak",
	driveways: "Newly laid block-paved driveway",
	solar: "Solar panels on a house roof",
	dentists: "Dental surgery with a treatment chair",
	physiotherapists: "Physiotherapist treating a patient",
	"hair-salons": "Hairdresser cutting a client's hair",
	"beauty-salons": "Beauty salon treatment room",
	restaurants: "Restaurant dining room",
	accountants: "Accountant working at a desk",
	solicitors: "Solicitor's office",
	"driving-instructors": "Driving instructor and learner in a car with an L plate",
	"estate-agents": "Estate agent at a terraced house door",
	"dog-groomers": "Dog groomer with a small dog",
};

interface TradeCard {
	href: string;
	title: string;
	excerpt: string;
	alt: string;
	src: string;
	srcset?: string;
	width: number;
	height: number;
}

const existingCards: TradeCard[] = [
	{
		href: "/services/website-design-for-electricians/",
		title: "Electricians",
		excerpt: "Call-outs, quotes and local search for NICEIC electricians.",
		alt: "Example website design for electricians",
		src: "/glc/assets/images/electricians/electrician-website-hero-desktop.webp",
		srcset:
			"/glc/assets/images/electricians/electrician-website-hero-desktop-w64.webp 64w, /glc/assets/images/electricians/electrician-website-hero-desktop-w80.webp 80w, /glc/assets/images/electricians/electrician-website-hero-desktop-w96.webp 96w, /glc/assets/images/electricians/electrician-website-hero-desktop-w128.webp 128w, /glc/assets/images/electricians/electrician-website-hero-desktop-w160.webp 160w, /glc/assets/images/electricians/electrician-website-hero-desktop-w200.webp 200w, /glc/assets/images/electricians/electrician-website-hero-desktop-w240.webp 240w, /glc/assets/images/electricians/electrician-website-hero-desktop-w280.webp 280w, /glc/assets/images/electricians/electrician-website-hero-desktop-w320.webp 320w, /glc/assets/images/electricians/electrician-website-hero-desktop-w400.webp 400w, /glc/assets/images/electricians/electrician-website-hero-desktop-w480.webp 480w, /glc/assets/images/electricians/electrician-website-hero-desktop.webp 557w",
		width: 557,
		height: 379,
	},
	{
		href: "/services/website-design-for-pubs/",
		title: "Pubs",
		excerpt: "Menus, events and bookings so you can stay behind the bar.",
		alt: "Example website design for pubs",
		src: "/glc/assets/images/pubs/pub-photo-hearth.webp",
		srcset:
			"/glc/assets/images/pubs/pub-photo-hearth-w64.webp 64w, /glc/assets/images/pubs/pub-photo-hearth-w80.webp 80w, /glc/assets/images/pubs/pub-photo-hearth-w96.webp 96w, /glc/assets/images/pubs/pub-photo-hearth-w128.webp 128w, /glc/assets/images/pubs/pub-photo-hearth-w160.webp 160w, /glc/assets/images/pubs/pub-photo-hearth-w200.webp 200w, /glc/assets/images/pubs/pub-photo-hearth-w240.webp 240w, /glc/assets/images/pubs/pub-photo-hearth-w280.webp 280w, /glc/assets/images/pubs/pub-photo-hearth-w320.webp 320w, /glc/assets/images/pubs/pub-photo-hearth-w400.webp 400w, /glc/assets/images/pubs/pub-photo-hearth-w480.webp 480w, /glc/assets/images/pubs/pub-photo-hearth-w560.webp 560w, /glc/assets/images/pubs/pub-photo-hearth-w640.webp 640w, /glc/assets/images/pubs/pub-photo-hearth-w720.webp 720w",
		width: 1536,
		height: 1024,
	},
	{
		href: "/services/website-design-for-landscape-gardeners/",
		title: "Landscape gardeners",
		excerpt: "Galleries, estimators and consultations for garden businesses.",
		alt: "Example website design for landscape gardeners",
		src: "/glc/assets/images/landscapers/garden-photo-dusk.webp",
		srcset:
			"/glc/assets/images/landscapers/garden-photo-dusk-w64.webp 64w, /glc/assets/images/landscapers/garden-photo-dusk-w80.webp 80w, /glc/assets/images/landscapers/garden-photo-dusk-w96.webp 96w, /glc/assets/images/landscapers/garden-photo-dusk-w128.webp 128w, /glc/assets/images/landscapers/garden-photo-dusk-w160.webp 160w, /glc/assets/images/landscapers/garden-photo-dusk-w200.webp 200w, /glc/assets/images/landscapers/garden-photo-dusk-w240.webp 240w, /glc/assets/images/landscapers/garden-photo-dusk-w280.webp 280w, /glc/assets/images/landscapers/garden-photo-dusk-w320.webp 320w, /glc/assets/images/landscapers/garden-photo-dusk-w400.webp 400w, /glc/assets/images/landscapers/garden-photo-dusk-w480.webp 480w, /glc/assets/images/landscapers/garden-photo-dusk-w560.webp 560w, /glc/assets/images/landscapers/garden-photo-dusk-w640.webp 640w, /glc/assets/images/landscapers/garden-photo-dusk-w720.webp 720w",
		width: 1536,
		height: 1024,
	},
];

function sentence(value: string): string {
	const text = value.trim();
	if (!text) return "";
	return `${text[0]!.toUpperCase()}${text.slice(1)}.`;
}

function specialistCards(): TradeCard[] {
	return specialistSpecs.map((spec) => {
		const title = labels[spec.key] ?? spec.name;
		return {
			href: `/services/${spec.slug}/`,
			title,
			excerpt: sentence(spec.faqFocus),
			alt: alts[spec.key] ?? title,
			src: `/glc/assets/images/trades/${spec.slug}.webp`,
			width: 960,
			height: 600,
		};
	});
}

function cardHtml(card: TradeCard): string {
	const href = escapeAttr(card.href);
	const srcset = card.srcset ? ` srcset="${escapeAttr(card.srcset)}" sizes="${CARD_SIZES}"` : "";
	return `<article class="glc-home-blog-card glc-home-trades__card" data-glc-carousel-card>
	<a class="glc-home-blog-card__media" href="${href}">
		<img${srcset} width="${card.width}" height="${card.height}" class="glc-home-blog-card__image" src="${escapeAttr(card.src)}" alt="${escapeAttr(card.alt)}" loading="lazy" decoding="async" />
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
