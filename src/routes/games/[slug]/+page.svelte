<script lang="ts">
	import { resolve } from '$app/paths';
	import { tagPath } from '#lib/paths.ts';
	import { site } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const card = $derived(data.card);

	const updated = $derived(
		new Date(`${card.updated}T00:00:00Z`).toLocaleDateString('en-GB', {
			day: 'numeric',
			month: 'long',
			year: 'numeric',
			timeZone: 'UTC'
		})
	);
</script>

<svelte:head>
	<title>{card.title}: how to play again · {site.name}</title>
	<meta name="description" content={card.summary} />
</svelte:head>

<article>
	<header>
		<a class="back" href={resolve('/')}>← All games</a>
		<h1>{card.title}</h1>
		<ul class="tags" aria-label="Tags">
			{#each card.tags as tag (tag)}
				<li><a href={tagPath(tag)}>{tag}</a></li>
			{/each}
		</ul>
	</header>

	<nav aria-label="On this card">
		{#each card.sections as section (section.id)}
			<a href="#{section.id}">{section.heading}</a>
		{/each}
	</nav>

	{#each card.sections as section (section.id)}
		<section id={section.id} class:lead={section.id === 'in-60-seconds'}>
			<h2>{section.heading}</h2>
			<!-- Built from the card's Markdown at build time; the renderer drops raw HTML and images. -->
			<!-- eslint-disable-next-line svelte/no-at-html-tags -->
			<div class="prose">{@html section.html}</div>
		</section>
	{/each}

	<footer>
		<p>
			Card last checked <time datetime={card.updated}>{updated}</time>.
			{#if card.steamId !== null}
				<a
					href="https://store.steampowered.com/app/{card.steamId}/"
					rel="external noopener noreferrer"
				>
					Steam page
				</a>.
			{/if}
		</p>
		{#if site.repoUrl}
			<p>
				Something wrong or missing?
				<a href="{site.repoUrl}/blob/main/cards/{card.slug}.md" rel="external noopener noreferrer">
					Improve this card
				</a>.
			</p>
		{/if}
	</footer>
</article>

<style>
	header {
		padding: 1rem 0 1.25rem;
	}

	.back {
		color: var(--muted);
		font-size: 0.9rem;
		text-decoration: none;
	}

	.back:hover {
		color: var(--accent);
	}

	h1 {
		margin: 0.75rem 0 0.75rem;
		font-size: clamp(1.9rem, 6vw, 2.6rem);
		letter-spacing: -0.02em;
	}

	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1.1rem;
		padding: 0.7rem 0;
		border-block: 1px solid var(--border);
		font-size: 0.9rem;
	}

	nav a {
		color: var(--muted);
		text-decoration: none;
	}

	nav a:hover {
		color: var(--accent);
	}

	section {
		margin-top: 2.25rem;
	}

	h2 {
		margin: 0 0 0.9rem;
		color: var(--accent);
		font-family: var(--mono);
		font-size: 0.85rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.lead {
		padding: 1.2rem 1.3rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
	}

	footer {
		margin-top: 2.5rem;
		color: var(--muted);
		font-size: 0.9rem;
	}

	footer p {
		margin: 0.25rem 0;
	}
</style>
