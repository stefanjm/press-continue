import { error } from '@sveltejs/kit';
import { allCards, findCard } from '#lib/server/cards.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => allCards.map(({ slug }) => ({ slug }));

export const load: PageServerLoad = ({ params }) => {
	const card = findCard(params.slug);
	if (!card) error(404, 'There is no card for this game yet.');
	return { card };
};
