<script lang="ts">
	import { afterNavigate, goto, snapshot } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { CardMeta } from '#lib/cards/format.ts';
	import CardLink from '#lib/components/CardLink.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { cardPath, tagPath } from '#lib/paths.ts';
	import { loadIndex, searchCards, type SearchIndex } from '#lib/search.ts';
	import { site } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let query = $state('');
	// Set by tag links: an exact filter, not a search.
	let tag = $state<string | null>(null);
	let index = $state.raw<SearchIndex | null>(null);
	let indexFailed = $state(false);
	let loading: Promise<void> | null = null;
	let input: HTMLInputElement;
	let list = $state<HTMLUListElement>();

	const term = $derived(query.trim());
	// null while the index is still on its way.
	const matches = $derived(term === '' ? data.cards : index ? searchCards(index, term) : null);
	const results = $derived.by(() => {
		const only = tag;
		return only === null ? matches : (matches?.filter((card) => card.tags.includes(only)) ?? null);
	});

	function ensureIndex() {
		loading ??= fetch(resolve('/search-index.json'))
			.then((response) => {
				if (!response.ok) throw new Error(`Search index: HTTP ${response.status}`);
				return response.text();
			})
			.then((json) => {
				index = loadIndex(json);
				indexFailed = false;
			})
			.catch((error: unknown) => {
				console.error(error);
				indexFailed = true;
				loading = null;
			});
	}

	$effect(() => {
		if (term !== '') ensureIndex();
	});

	afterNavigate(({ type }) => {
		const { searchParams, hash } = new URL(location.href);
		// The tag only ever changes by following a link, so the address is always right.
		tag = searchParams.get('tag');
		// The header's search link and the "/" shortcut on other pages land here.
		if (hash === '#search') input.focus();
		// The typed search is not in the address; on back and reload the snapshot restores it.
		const shared = searchParams.get('q');
		if (type === 'popstate' || (type === 'enter' && shared === null)) return;
		query = shared ?? '';
	});

	// Going back from a card returns to the search you came from.
	snapshot({
		id: 'home-search',
		capture: () => query,
		restore: (value) => (query = value)
	});

	// The list works like a menu: one row is selected, the arrow keys or the mouse
	// move the selection, and Enter opens it. -1 means nothing is selected.
	// While searching, the top result is selected, so Enter opens it straight away.
	// Assigning to it moves the selection; a new set of results resets it.
	let selected = $derived(term !== '' && results && results.length > 0 ? 0 : -1);

	function open(card: CardMeta | undefined) {
		if (card) void goto(cardPath(card.slug));
	}

	function openSelected(event: SubmitEvent) {
		event.preventDefault();
		open(results?.[selected]);
	}

	function menuKeys(event: KeyboardEvent) {
		if (event.ctrlKey || event.metaKey || event.altKey || !results) return;
		const target = event.target as HTMLElement;
		const inSearch = target === input;
		// Other controls keep their own keys: the settings panel, buttons, any other field.
		if (
			!inSearch &&
			target.closest('input, textarea, select, button, [popover], [contenteditable]')
		) {
			return;
		}

		if (event.key === 'Escape' && inSearch && query !== '') {
			event.preventDefault();
			query = '';
		} else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			const step = event.key === 'ArrowDown' ? 1 : -1;
			selected = Math.max(-1, Math.min(results.length - 1, selected + step));
			const row = list?.children[selected]?.querySelector('a');
			(row ?? input).scrollIntoView({ block: 'nearest' });
			// Someone tabbing through the rows keeps real focus on the selected one.
			if (target.closest('.grid')) (row ?? input).focus();
		} else if (event.key === 'Enter' && !inSearch && !target.closest('a')) {
			open(results[selected]);
		}
	}
</script>

<svelte:window onkeydown={menuKeys} />

<svelte:head>
	<title>{site.name}</title>
	<meta name="description" content={site.tagline} />
	<meta property="og:title" content={site.name} />
	<meta property="og:description" content={site.tagline} />
</svelte:head>

<section class="intro">
	<h1>Remember how to play.</h1>
	<p>
		Short refreshers for games you are coming back to: the controls, what people forget, and what to
		check first.
	</p>

	<form role="search" onsubmit={openSelected}>
		<label class="visually-hidden" for="search">Search games</label>
		<Icon name="search" size={20} />
		<input
			id="search"
			type="search"
			placeholder="Search games"
			autocomplete="off"
			autocapitalize="off"
			spellcheck="false"
			enterkeyhint="go"
			bind:this={input}
			bind:value={query}
			onfocus={ensureIndex}
		/>
		{#if query === ''}
			<kbd title="Press / to search">/</kbd>
		{/if}
	</form>

	{#if data.tags.length > 0}
		<ul class="tags" aria-label="Browse by tag">
			{#each data.tags as name (name)}
				<li>
					<a class="pill" href={tagPath(name)} aria-current={tag === name ? 'true' : undefined}>
						{name}
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<div class="list-head">
	<p class="status" aria-live="polite">
		{#if results}
			{results.length}
			{#if term === ''}
				{results.length === 1 ? 'game' : 'games'}
			{:else}
				{results.length === 1 ? 'result' : 'results'} for “{term}”
			{/if}
			{#if tag !== null}
				tagged “{tag}” · <a href={resolve('/')}>show all games</a>
			{/if}
		{:else if indexFailed}
			Search could not be loaded. Check your connection and reload the page.
		{:else}
			Searching…
		{/if}
	</p>
	<p class="keys" aria-hidden="true"><kbd>↑</kbd> <kbd>↓</kbd> move <kbd>Enter</kbd> open</p>
</div>

{#if results && results.length > 0}
	<ul class="grid" bind:this={list}>
		{#each results as card, i (card.slug)}
			<li><CardLink {card} selected={i === selected} onselect={() => (selected = i)} /></li>
		{/each}
	</ul>
{:else if results}
	<p class="empty">
		No card matches that yet.
		{#if site.repoUrl}
			Cards are written by players, so you could
			<a href="{site.repoUrl}/blob/main/CONTRIBUTING.md" rel="external noopener noreferrer">
				write it
			</a>.
		{/if}
	</p>
{/if}

<style>
	.intro {
		padding: clamp(2.5rem, 8vw, 5rem) 0 2.5rem;
	}

	h1 {
		max-width: 12em;
		font-size: clamp(2.6rem, 9vw, 5rem);
		letter-spacing: -0.04em;
	}

	.intro p {
		max-width: 33rem;
		margin: 1.25rem 0 2rem;
		color: var(--muted);
		font-size: 1.2rem;
		line-height: 1.5;
	}

	form {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		max-width: 38rem;
		padding: 0 1rem;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--muted);
	}

	form:focus-within {
		border-color: var(--accent-strong);
		box-shadow: 0 0 0 1px var(--accent-strong);
	}

	input {
		flex: 1;
		min-width: 0;
		padding: 0.95rem 0;
		border: 0;
		outline: none;
		background: none;
		color: var(--text);
		font: inherit;
		font-size: 1.15rem;
	}

	input::placeholder {
		color: var(--muted);
	}

	.intro .tags {
		max-width: 38rem;
		margin-top: 1rem;
	}

	.list-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		padding: 0 1rem 0.6rem 0.75rem;
		border-bottom: 1px solid var(--line);
		color: var(--muted);
		font-size: 0.875rem;
	}

	.list-head p {
		margin: 0;
	}

	.keys {
		white-space: nowrap;
	}

	.keys kbd {
		box-shadow: none;
	}

	.grid {
		margin: 0.4rem 0 0;
		padding: 0;
		list-style: none;
	}

	.empty {
		padding: 1.5rem 0.75rem;
		color: var(--muted);
	}

	@media (hover: none), (max-width: 44rem) {
		.keys,
		form kbd {
			display: none;
		}
	}
</style>
