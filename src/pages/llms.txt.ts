import type { APIRoute } from "astro";

import { businessAddressText } from "../data/glc/business";
import { specialistList } from "../data/glc/trades/specialists";

/**
 * llms.txt (https://llmstxt.org) — a short map of the business for answer engines.
 * The address comes from the same object as the site-wide JSON-LD.
 */
export const GET: APIRoute = ({ site }) => {
	const origin = (site ?? new URL("https://glcwebsolutions.co.uk")).origin;
	const page = (path: string, title: string, note: string) => `- [${title}](${origin}${path}): ${note}`;

	const body = `# GLC Web Solutions

> Website design and development, SEO and GEO, Google and Meta paid ads, and digital and AI consultancy for sole traders and small businesses across London and the South-East. Based in ${businessAddressText()}. Gareth Cross designs and builds every site. Website packages start at £445. Clients own their site code and can move to their own hosting at no extra charge.

Consultations are by call, WhatsApp, email (gareth@glcwebsolutions.co.uk) or video. Phone 07958 793388. There is no office to visit and no outsourced production team.

## Services

${page("/website-design-and-development/", "Website design and development", "Bespoke sites for sole traders and small businesses. Packages from £445.")}
${page("/seo-and-geo-services/", "SEO and GEO", "Visibility on Google and in AI answers. Practical changes, walked through one to one.")}
${page("/digital-paid-marketing/", "Google and Meta paid ads", "Setup and management when a business needs enquiries faster.")}
${page("/digital-consultancy/", "Digital and AI consultancy", "One conversation and a clear next step, including practical AI.")}
${page("/services/website-design-for-electricians/", "Website design for electricians", "Trade landing for electrician websites.")}
${page("/services/website-design-for-pubs/", "Website design for pubs", "Trade landing for pub websites.")}
${page("/services/website-design-for-landscape-gardeners/", "Website design for landscape gardeners", "Trade landing for landscaper websites.")}
${specialistList.map((trade) => page(`/services/${trade.slugs[0]}/`, trade.hero.titleLead, trade.hero.lead)).join("\n")}

## Company

${page("/", "Home", "What GLC Web Solutions does, with prices and common questions.")}
${page("/about/", "About", "Gareth Cross, founder. He does the design, build, hosting and search himself.")}
${page("/contacts/", "Contact", "Email, phone, WhatsApp and the enquiry form. Free consultation.")}
${page("/costs/", "Costs", "Website package prices and what each one includes.")}
${page("/website-ownership-and-terms/", "Ownership and terms", "Clients own their website and can move it at no extra charge. Prices, payment, hosting and how to leave.")}
${page("/services/", "Services", "The four services and the local pages for Kent and South East London.")}
${page("/services/website-design-and-development-services-in-gravesend/", "Gravesend", "Local page for the business's home town.")}
${page("/services/website-design-and-development-services-in-dartford/", "Dartford", "Second local page, for Dartford and nearby towns.")}
${page("/all-posts/", "Blog", "Practical guides on websites, SEO, AI search and paid ads.")}
${page("/special-offer/", "Free website design", "A design within about 48 hours, with no obligation to continue.")}

## Optional

${page("/sitemap.xml", "Sitemap", "Every public page, post and category.")}
`;

	return new Response(body, {
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
			"Cache-Control": "public, max-age=3600",
		},
	});
};
