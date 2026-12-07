/** Lowercase and strip accents, so "Pokémon" and "pokemon" compare equal. */
export const fold = (text: string) => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
