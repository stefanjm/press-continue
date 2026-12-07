<script lang="ts">
	import { afterNavigate, goto, snapshot } from '$app/navigation';
	import { resolve } from '$app/paths';
	import CardLink from '#lib/components/CardLink.svelte';
	import { cardPath } from '#lib/paths.ts';
	import { loadIndex, searchCards, type SearchIndex } from '#lib/search.ts';
	import { site } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let query = $state('');
	// Set by the tag links on card pages: an exact filter, not a search.
	let tag = $state<string | null>(null);
	let index = $state.raw<SearchIndex | null>(null);
	let indexFailed = $state(false);
	let loading: Promise<void> | null = null;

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
		const params = new URL(location.href).searchParams;
		// The tag only ever changes by following a link, so the address is always right.
		tag = params.get('tag');
		// The typed search is not in the address; on back and reload the snapshot restores it.
		const shared = params.get('q');
		if (type === 'popstate' || (type === 'enter' && shared === null)) return;
		query = shared ?? '';
	});

	// Going back from a card returns to the search you came from.
	snapshot({
		id: 'home-search',
		capture: () => query,
		restore: (value) => (query = value)
	});

	function openFirstResult(event: SubmitEvent) {
		event.preventDefault();
		const first = term !== '' && results?.[0];
		if (first) void goto(cardPath(first.slug));
	}
</script>

<svelte:head>
	<title>{site.name}: quick refreshers for games you are coming back to</title>
	<meta name="description" content={site.tagline} />
</svelte:head>

<section class="intro">
	<h1>Back after a break?</h1>
	<p>
		Find your game and get the controls, the things people forget and what to check first. Then
		press continue.
	</p>

	<form role="search" onsubmit={openFirstResult}>
		<label class="visually-hidden" for="search">Search games</label>
		<input
			id="search"
			type="search"
			placeholder="Search by game or tag"
			autocomplete="off"
			autocapitalize="off"
			spellcheck="false"
			enterkeyhint="go"
			bind:value={query}
			onfocus={ensureIndex}
		/>
	</form>
</section>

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

{#if results && results.length > 0}
	<ul class="grid">
		{#each results as card (card.slug)}
			<li><CardLink {card} /></li>
		{/each}
	</ul>
{:else if results}
	<p class="empty">
		No card matches that yet.
		{#if site.repoUrl}
			<a href={site.repoUrl} rel="external noopener noreferrer">Cards are written by players</a>, so
			you could add it.
		{/if}
	</p>
{/if}

<style>
	.intro {
		padding: 2rem 0 1.5rem;
	}

	h1 {
		margin: 0 0 0.5rem;
		font-size: clamp(1.9rem, 6vw, 2.6rem);
		letter-spacing: -0.02em;
	}

	.intro p {
		max-width: 34rem;
		margin: 0 0 1.5rem;
		color: var(--muted);
	}

	input {
		width: 100%;
		padding: 0.8rem 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--text);
		font: inherit;
		font-size: 1.1rem;
	}

	input:focus-visible {
		border-color: var(--accent);
		outline-offset: 0;
		border-radius: var(--radius);
	}

	.status {
		margin: 0 0 0.75rem;
		color: var(--muted);
		font-family: var(--mono);
		font-size: 0.8rem;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr));
		gap: 0.9rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.empty {
		color: var(--muted);
	}
</style>
