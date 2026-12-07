import { describe, expect, it } from 'vitest';
import type { CardMeta } from './cards/format.ts';
import { buildIndex, loadIndex, searchCards } from './search.ts';

const card = (slug: string, title: string, tags: string[], summary = ''): CardMeta => ({
	slug,
	title,
	steamId: null,
	tags,
	updated: '2026-12-01',
	summary
});

const cards = [
	card('hollow-knight', 'Hollow Knight', ['metroidvania', 'action'], 'You explore Hallownest.'),
	card('hades', 'Hades', ['roguelike', 'action'], 'You escape the Underworld.'),
	card('chess', 'Chess', ['board', 'knight'], 'You move pieces.'),
	card('half-life', 'Half-Life', ['shooter', 'simulation']),
	card('stardew-valley', 'Stardew Valley', ['farming', 'life-sim', 'co-op']),
	card('faction-wars', 'Faction Wars', ['cozy', 'open-world']),
	card('pokemon-red', 'Pokémon Red', ['rpg'], 'You catch monsters in the action-packed tall grass.')
];

// Search the way the browser does: from the serialised index.
const index = loadIndex(JSON.stringify(buildIndex(cards)));
const slugs = (query: string) => searchCards(index, query).map((result) => result.slug);

describe('search', () => {
	it('returns whole cards from the serialised index', () => {
		expect(searchCards(index, 'hades')).toEqual([cards[1]]);
	});

	it('matches while typing, tolerates typos and ignores case', () => {
		expect(slugs('holl')).toEqual(['hollow-knight']);
		expect(slugs('HOLOW KNIHGT')).toEqual(['hollow-knight']);
	});

	it('ignores accents', () => {
		expect(slugs('pokemon')).toEqual(['pokemon-red']);
	});

	it('finds cards by tag', () => {
		expect(slugs('action').slice(0, 2).sort()).toEqual(['hades', 'hollow-knight']);
		expect(slugs('metroidvania')).toEqual(['hollow-knight']);
	});

	it('ranks a title match above a tag match', () => {
		expect(slugs('knight')).toEqual(['hollow-knight', 'chess']);
	});

	it('does not search summaries', () => {
		expect(slugs('underworld')).toEqual([]);
	});

	it('finds hyphenated names however they are typed', () => {
		expect(slugs('half-life')).toEqual(['half-life']);
		expect(slugs('half life')).toEqual(['half-life']);
		expect(slugs('halflife')).toEqual(['half-life']);
		expect(slugs('life')).toEqual(['half-life', 'stardew-valley']);
	});

	it('keeps a typed hyphenated word whole', () => {
		// Split in two, "co" and "op" would prefix-match "cozy" and "open-world".
		expect(slugs('co-op')).toEqual(['stardew-valley']);
		expect(slugs('life-sim')).toEqual(['stardew-valley']);
	});

	it('ranks an exact tag above a near-miss title', () => {
		expect(slugs('action')).toEqual(expect.arrayContaining(['hades', 'hollow-knight']));
		expect(slugs('action').at(-1)).toBe('faction-wars');
	});

	it('requires every word to match', () => {
		expect(slugs('hollow roguelike')).toEqual([]);
	});
});
