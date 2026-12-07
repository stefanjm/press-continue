import { fold } from '../text.ts';
import type { Card } from './format.ts';
import { parseCard, type ParseOptions } from './parse.ts';

export interface CardProblem {
	slug: string;
	message: string;
}

const byTitle = new Intl.Collator('en', { sensitivity: 'base', numeric: true });

/**
 * Parse every card and run the checks that span cards.
 * `sources` maps slug (file name without `.md`) to file contents.
 */
export function loadCollection(
	sources: Record<string, string>,
	options: ParseOptions = {}
): { cards: Card[]; problems: CardProblem[] } {
	const cards: Card[] = [];
	const problems: CardProblem[] = [];

	for (const slug of Object.keys(sources).sort()) {
		const result = parseCard(slug, sources[slug], options);
		if (result.ok) cards.push(result.card);
		else problems.push(...result.problems.map((message) => ({ slug, message })));
	}

	const steamIds = new Map<number, string>();
	const titles = new Map<string, string>();
	for (const card of cards) {
		const sameGame = card.steamId === null ? undefined : steamIds.get(card.steamId);
		if (sameGame) {
			problems.push({
				slug: card.slug,
				message: `steam_id ${card.steamId} is already used by cards/${sameGame}.md.`
			});
		} else if (card.steamId !== null) {
			steamIds.set(card.steamId, card.slug);
		}

		// Folded like search, so "Pokémon" and "Pokemon" count as the same game.
		const titleKey = fold(card.title);
		const sameTitle = titles.get(titleKey);
		if (sameTitle) {
			problems.push({
				slug: card.slug,
				message: `Title "${card.title}" is already used by cards/${sameTitle}.md.`
			});
		} else {
			titles.set(titleKey, card.slug);
		}
	}

	cards.sort((a, b) => byTitle.compare(a.title, b.title) || a.slug.localeCompare(b.slug));
	return { cards, problems };
}
