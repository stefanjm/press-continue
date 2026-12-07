/**
 * The game card format. A card is one Markdown file in `cards/`, named
 * `<slug>.md`, with YAML frontmatter and exactly these sections, in this order.
 *
 * This module is shared by the site build and by `scripts/validate-cards.ts`,
 * so it must stay free of SvelteKit imports.
 */
export const SECTIONS = [
	{ id: 'in-60-seconds', heading: 'In 60 seconds' },
	{ id: 'controls', heading: 'Controls' },
	{ id: 'things-people-forget', heading: 'Things people forget' },
	{ id: 'coming-back', heading: 'Coming back after a break' }
] as const;

export type SectionId = (typeof SECTIONS)[number]['id'];

export const REQUIRED_FRONTMATTER = ['title', 'tags', 'updated'] as const;
export const OPTIONAL_FRONTMATTER = ['steam_id'] as const;

export const MAX_TITLE_LENGTH = 100;
export const MAX_TAGS = 8;
export const MAX_SUMMARY_LENGTH = 200;

/** What listings and search need to know about a card. */
export interface CardMeta {
	slug: string;
	title: string;
	/** Steam app id, or null for games that are not on Steam. */
	steamId: number | null;
	tags: string[];
	/** ISO date (YYYY-MM-DD) the card was last checked against the game. */
	updated: string;
	/** Plain-text opening of the "In 60 seconds" section. */
	summary: string;
}

export interface CardSection {
	id: SectionId;
	heading: string;
	/** Rendered from Markdown with raw HTML and images stripped; safe to inject. */
	html: string;
}

export interface Card extends CardMeta {
	sections: CardSection[];
}

export function toMeta({ slug, title, steamId, tags, updated, summary }: Card): CardMeta {
	return { slug, title, steamId, tags, updated, summary };
}
