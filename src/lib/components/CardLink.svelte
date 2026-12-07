<script lang="ts">
	import type { CardMeta } from '#lib/cards/format.ts';
	import { cardPath } from '#lib/paths.ts';

	let { card }: { card: CardMeta } = $props();
</script>

<a class="card" href={cardPath(card.slug)}>
	<h2>{card.title}</h2>
	<p>{card.summary}</p>
	<ul class="tags" aria-label="Tags">
		{#each card.tags as tag (tag)}
			<li><span>{tag}</span></li>
		{/each}
	</ul>
</a>

<style>
	.card {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		height: 100%;
		padding: 1.1rem 1.2rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		color: inherit;
		text-decoration: none;
		transition: border-color 0.12s;
	}

	.card:hover {
		border-color: var(--accent);
	}

	h2 {
		margin: 0;
		font-size: 1.15rem;
	}

	p {
		flex: 1;
		margin: 0;
		color: var(--muted);
		font-size: 0.92rem;
		line-height: 1.5;
	}
</style>
