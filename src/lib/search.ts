import MiniSearch, { type Options } from 'minisearch';
import type { CardMeta } from './cards/format.ts';
import { fold } from './text.ts';

export type SearchIndex = MiniSearch<CardMeta>;

const WORD = /[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu;
const words = (text: string): string[] => text.match(WORD) ?? [];

/**
 * The index is built at build time and loaded in the browser, and MiniSearch
 * needs identical options on both sides, so they live here.
 */
const options: Options<CardMeta> = {
	idField: 'slug',
	// Titles and tags only: people search for a game by name, and fuzzy matching
	// against summary prose would return near-misses on ordinary words.
	fields: ['title', 'tags'],
	storeFields: ['slug', 'title', 'steamId', 'tags', 'updated', 'summary'],
	// A hyphenated word is indexed whole and as its parts, so "half-life", "half life"
	// and "life" all find Half-Life.
	tokenize: (text) =>
		words(text).flatMap((word) => (word.includes('-') ? [word, ...word.split('-')] : [word])),
	// Fold case and accents so "pokemon" finds "Pokémon".
	processTerm: fold,
	searchOptions: {
		// A typed "co-op" stays one word; split in two it would match any game with
		// a word starting "co" and another starting "op".
		tokenize: words,
		boost: { title: 2 },
		// Typos count for less than the default, so a near-miss title ("Faction")
		// cannot outrank a game that has the exact tag ("action").
		weights: { fuzzy: 0.2, prefix: 0.375 },
		prefix: true,
		// Allowed typos grow with word length: one from 2 letters, two from 5.
		fuzzy: 0.3,
		combineWith: 'AND'
	}
};

export function buildIndex(cards: CardMeta[]): SearchIndex {
	const index = new MiniSearch<CardMeta>(options);
	index.addAll(cards);
	return index;
}

export function loadIndex(json: string): SearchIndex {
	return MiniSearch.loadJSON<CardMeta>(json, options);
}

export function searchCards(index: SearchIndex, query: string): CardMeta[] {
	return index.search(query).map(({ slug, title, steamId, tags, updated, summary }) => ({
		slug: slug as string,
		title: title as string,
		steamId: steamId as number | null,
		tags: tags as string[],
		updated: updated as string,
		summary: summary as string
	}));
}
