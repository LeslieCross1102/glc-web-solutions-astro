import {
	SPECIALIST_HUB_HREF,
	groupedTradeLinks,
	relatedTradeLinks,
	tradeGroups,
	tradeLinks,
	type TradeLink,
} from "./trades/catalog";

export interface BusinessPageLink {
	key: string;
	label: string;
	href: string;
	group: string;
	anchor: string;
}

export const specialistHubHref = SPECIALIST_HUB_HREF;

export const businessPageGroups = tradeGroups.map((group) => group.title);

function toBusinessPage(item: TradeLink, groupTitle: string, anchor: string): BusinessPageLink {
	return {
		key: item.key,
		label: item.label,
		href: item.href,
		group: groupTitle,
		anchor,
	};
}

export const businessPages: BusinessPageLink[] = groupedTradeLinks().flatMap((group) =>
	group.items.map((item) => toBusinessPage(item, group.title, group.anchor)),
);

export function businessPagesInGroup(group: string): BusinessPageLink[] {
	return businessPages.filter((page) => page.group === group);
}

export function groupedBusinessPages() {
	return groupedTradeLinks().map((group) => ({
		id: group.id,
		title: group.title,
		anchor: group.anchor,
		items: group.items.map((item) => toBusinessPage(item, group.title, group.anchor)),
	}));
}

export function relatedBusinessPages(key: string): BusinessPageLink[] {
	const known = tradeLinks.some((item) => item.key === key);
	if (!known) return businessPages;
	return relatedTradeLinks(key).map((item) => {
		const group = tradeGroups.find((entry) => entry.id === item.group)!;
		return toBusinessPage(item, group.title, group.anchor);
	});
}
