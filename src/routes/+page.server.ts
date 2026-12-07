import { toMeta } from '#lib/cards/format.ts';
import { allCards } from '#lib/server/cards.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({ cards: allCards.map(toMeta) });
