import { json } from '@sveltejs/kit';
import { toMeta } from '#lib/cards/format.ts';
import { buildIndex } from '#lib/search.ts';
import { allCards } from '#lib/server/cards.ts';
import type { RequestHandler } from './$types';

// Prerendered to a static file; the browser fetches it the first time someone searches.
export const prerender = true;

export const GET: RequestHandler = () => json(buildIndex(allCards.map(toMeta)));
