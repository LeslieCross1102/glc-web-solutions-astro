import { electricians } from "./electricians";
import { landscapers } from "./landscapers";
import { pubs } from "./pubs";
import { specialistBySlug, specialistList, specialists } from "./specialists";
import type { TradeData, TradeKey } from "./types";

export const trades: Record<TradeKey, TradeData> = { electricians, pubs, landscapers, ...specialists };

export function tradeBySlug(slug: string): TradeData | undefined {
	return Object.values(trades).find((trade) => trade.slugs.includes(slug));
}

export { specialistBySlug, specialistList, specialists };
export {
	SPECIALIST_HUB_HREF,
	groupedTradeLinks,
	relatedTradeLinks,
	tradeHref,
	tradeLabel,
	tradeLinks,
	tradeGroups,
} from "./catalog";
export type { TradeData, TradeKey } from "./types";
