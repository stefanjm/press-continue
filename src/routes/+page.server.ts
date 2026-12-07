import { toMeta } from '#lib/cards/format.ts';
import { allCards } from '#lib/server/cards.ts';
import type { PageServerLoad } from './$types';

const MAX_TAGS_SHOWN = 14;

export const load: PageServerLoad = () => {
	const counts = new Map<string, number>();
	for (const card of allCards) {
		for (const tag of card.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
	}

	return {
		cards: allCards.map(toMeta),
		// The most used tags, as a way in for people who are browsing rather than searching.
		tags: [...counts]
			.sort(([a, countA], [b, countB]) => countB - countA || a.localeCompare(b))
			.slice(0, MAX_TAGS_SHOWN)
			.map(([tag]) => tag)
	};
};
