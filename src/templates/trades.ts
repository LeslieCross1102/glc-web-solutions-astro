import { electricians } from "../data/glc/trades/electricians";
import { landscapers } from "../data/glc/trades/landscapers";
import { pubs } from "../data/glc/trades/pubs";
import { specialistBySlug } from "../data/glc/trades/specialists";
import Electricians from "./trades/Electricians.astro";
import Landscapers from "./trades/Landscapers.astro";
import Pubs from "./trades/Pubs.astro";
import Specialist from "./trades/Specialist.astro";
import type { TemplateMatcher } from "./types";

/** Mirrors glc_is_custom_{electricians,pubs,landscapers}_page(): exact post_name match against each trade's slug list */
export const match: TemplateMatcher = ({ slug }) => {
	if (electricians.slugs.includes(slug)) {
		return { component: Electricians, bodyClass: electricians.bodyClass, trade: "electricians", replaceRendered: true };
	}
	if (pubs.slugs.includes(slug)) {
		return { component: Pubs, bodyClass: pubs.bodyClass, trade: "pubs", replaceRendered: true };
	}
	if (landscapers.slugs.includes(slug)) {
		return { component: Landscapers, bodyClass: landscapers.bodyClass, trade: "landscapers", replaceRendered: true };
	}
	const specialist = specialistBySlug(slug);
	if (specialist) {
		return { component: Specialist, bodyClass: specialist.bodyClass, trade: "trade", replaceRendered: true };
	}
	return null;
};
