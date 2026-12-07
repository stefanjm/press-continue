import { resolve } from '$app/paths';

/** Card URLs end in a slash so they match the prerendered `games/<slug>/index.html` exactly. */
export const cardPath = (slug: string) => resolve(`games/${slug}/`);

/** The home page listing exactly the cards that carry this tag. */
export const tagPath = (tag: string) => resolve(`/?tag=${encodeURIComponent(tag)}`);
