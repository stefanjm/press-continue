import { loadCollection } from '../cards/collection.ts';
import type { Card } from '../cards/format.ts';

const files = import.meta.glob<string>('/cards/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});

const sources = Object.fromEntries(
	Object.entries(files).map(([path, source]) => [
		path.slice('/cards/'.length, -'.md'.length),
		source
	])
);

const { cards, problems } = loadCollection(sources);

// An invalid card fails the build (and shows in the dev overlay) instead of
// quietly disappearing from the site.
if (problems.length > 0) {
	const lines = problems.map(({ slug, message }) => `  cards/${slug}.md: ${message}`);
	throw new Error(`Invalid game cards:\n${lines.join('\n')}`);
}

/** Every card, sorted by title. */
export const allCards: readonly Card[] = cards;

const bySlug = new Map(cards.map((card) => [card.slug, card]));

export function findCard(slug: string): Card | undefined {
	return bySlug.get(slug);
}
