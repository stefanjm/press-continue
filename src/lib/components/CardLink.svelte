<script lang="ts">
	import type { CardMeta } from '#lib/cards/format.ts';
	import { cardPath } from '#lib/paths.ts';

	let {
		card,
		selected = false,
		onselect
	}: { card: CardMeta; selected?: boolean; onselect?: () => void } = $props();
</script>

<!--
	One row of the game list. The list has a single selection, moved by the
	arrow keys, the mouse or Tab, so the row reports when it should take it.
-->
<a
	class="row"
	class:selected
	href={cardPath(card.slug)}
	onfocus={onselect}
	onpointermove={(event) => {
		// Touch scrolling also moves the pointer; only a mouse should move the selection.
		if (event.pointerType === 'mouse' && !selected) onselect?.();
	}}
>
	<span class="cursor" aria-hidden="true"></span>
	<div class="text">
		<h2>{card.title}</h2>
		<p>{card.summary}</p>
		<ul class="tags" aria-label="Tags">
			{#each card.tags as tag (tag)}
				<li class="pill">{tag}</li>
			{/each}
		</ul>
	</div>
</a>

<style>
	.row {
		display: grid;
		grid-template-columns: 1rem minmax(0, 1fr);
		align-items: start;
		gap: 1rem;
		padding: 1.1rem 1rem 1.2rem 0.75rem;
		border-radius: var(--radius);
		text-decoration: none;
	}

	.row:focus-visible {
		outline-offset: -2px;
		border-radius: var(--radius);
	}

	/* Sits level with the title. */
	.cursor {
		width: 0;
		height: 0;
		margin-top: 0.4rem;
		border-block: 0.4rem solid transparent;
		border-left: 0.65rem solid transparent;
	}

	h2 {
		font-size: 1.5rem;
	}

	p {
		margin: 0.3rem 0 0;
		overflow: hidden;
		color: var(--muted);
		font-size: 0.9375rem;
		line-height: 1.45;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.tags {
		margin-top: 0.7rem;
	}

	.selected {
		background: var(--accent);
		color: var(--on-accent);
	}

	.selected :is(p, .pill) {
		color: inherit;
	}

	.selected .pill {
		border-color: color-mix(in srgb, currentColor 28%, transparent);
	}

	.selected .cursor {
		border-left-color: var(--accent-strong);
	}

	@media (max-width: 44rem) {
		p {
			display: -webkit-box;
			white-space: normal;
			-webkit-box-orient: vertical;
			-webkit-line-clamp: 2;
			line-clamp: 2;
		}
	}
</style>
