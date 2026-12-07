<script lang="ts">
	import { resolve } from '$app/paths';
	import Icon from '#lib/components/Icon.svelte';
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

	// The section being read, for the cursor in the side menu.
	let current = $state('in-60-seconds');

	$effect(() => {
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) if (entry.isIntersecting) current = entry.target.id;
			},
			// A section counts as current while it crosses a line a quarter of the way down.
			{ rootMargin: '-25% 0px -75% 0px' }
		);
		for (const { id } of card.sections) {
			const section = document.getElementById(id);
			if (section) observer.observe(section);
		}
		return () => observer.disconnect();
	});
</script>

<svelte:head>
	<title>{card.title} · {site.name}</title>
	<meta name="description" content={card.summary} />
	<meta property="og:title" content="{card.title}: how to play again" />
	<meta property="og:description" content={card.summary} />
</svelte:head>

<article>
	<header>
		<a class="back no-print" href={resolve('/')}>
			<Icon name="back" size={16} />
			All games
		</a>
		<h1>{card.title}</h1>
		<ul class="tags" aria-label="Tags">
			{#each card.tags as tag (tag)}
				<li><a class="pill" href={tagPath(tag)}>{tag}</a></li>
			{/each}
		</ul>
		<p class="meta">
			<span>Last checked <time datetime={card.updated}>{updated}</time></span>
			{#if card.steamId !== null}
				<a
					href="https://store.steampowered.com/app/{card.steamId}/"
					rel="external noopener noreferrer"
				>
					Steam page
					<Icon name="external" size={14} />
				</a>
			{/if}
			<button class="no-print" type="button" onclick={() => window.print()}>
				<Icon name="print" size={14} />
				Print
			</button>
		</p>
	</header>

	<div class="layout">
		<nav class="no-print" aria-label="On this card">
			{#each card.sections as section (section.id)}
				<a href="#{section.id}" aria-current={current === section.id ? 'true' : undefined}>
					<span class="cursor" aria-hidden="true"></span>
					{section.heading}
				</a>
			{/each}
		</nav>

		<div class="sections">
			{#each card.sections as section (section.id)}
				<section id={section.id}>
					<h2>{section.heading}</h2>
					<!-- Built from the card's Markdown at build time; the renderer drops raw HTML and images. -->
					<!-- eslint-disable-next-line svelte/no-at-html-tags -->
					<div class="prose">{@html section.html}</div>
				</section>
			{/each}

			<footer>
				{#if site.repoUrl}
					<p class="no-print">
						Something wrong or missing?
						<a
							href="{site.repoUrl}/blob/main/cards/{card.slug}.md"
							rel="external noopener noreferrer"
						>
							Improve this card
						</a>
					</p>
				{/if}
				<p>
					Card text is licensed
					<a
						href="https://creativecommons.org/licenses/by-sa/4.0/"
						rel="external license noopener noreferrer"
					>
						CC BY-SA 4.0
					</a>
				</p>
			</footer>
		</div>
	</div>
</article>

<style>
	header {
		padding: 2rem 0 2.5rem;
	}

	.back {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		margin-left: -0.6rem;
		padding: 0.3rem 0.6rem;
		border-radius: 8px;
		color: var(--muted);
		font-size: 0.9375rem;
		text-decoration: none;
	}

	.back:hover {
		background: var(--raised);
		color: var(--text);
	}

	h1 {
		margin: 1.25rem 0 1rem;
		font-size: clamp(2.6rem, 9vw, 4.5rem);
		letter-spacing: -0.04em;
	}

	.meta {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem 1.25rem;
		margin: 0.9rem 0 0;
		color: var(--muted);
		font-size: 0.9375rem;
	}

	.meta :is(a, button) {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		text-decoration: none;
		cursor: pointer;
	}

	.meta :is(a, button):hover {
		color: var(--text);
		text-decoration: underline;
	}

	.layout {
		display: grid;
		grid-template-columns: 13rem minmax(0, 1fr);
		gap: 3rem;
		padding-top: 2.5rem;
		border-top: 1px solid var(--line);
	}

	nav {
		position: sticky;
		top: 5.75rem;
		display: grid;
		gap: 0.15rem;
		align-self: start;
		font-size: 0.9375rem;
	}

	nav a {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		padding: 0.4rem 0.6rem;
		border-radius: 8px;
		color: var(--muted);
		text-decoration: none;
	}

	nav a:hover {
		color: var(--text);
	}

	.cursor {
		flex: none;
		width: 0;
		height: 0;
		border-block: 0.3rem solid transparent;
		border-left: 0.5rem solid transparent;
	}

	nav a[aria-current] {
		background: var(--accent);
		color: var(--on-accent);
		font-weight: 600;
	}

	nav a[aria-current] .cursor {
		border-left-color: var(--accent-strong);
	}

	.sections {
		display: grid;
		gap: 3.5rem;
		min-width: 0;
	}

	h2 {
		margin-bottom: 1.25rem;
		font-size: 1.75rem;
	}

	footer {
		display: grid;
		gap: 0.3rem;
		padding-top: 1.5rem;
		border-top: 1px solid var(--line);
		color: var(--muted);
		font-size: 0.9375rem;
	}

	footer p {
		margin: 0;
	}

	footer a:hover {
		color: var(--text);
	}

	@media (max-width: 52rem) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
			gap: 2rem;
			padding-top: 1.25rem;
		}

		/* On a phone the menu becomes one scrolling line that stays under the header. */
		nav {
			top: 3.75rem;
			z-index: 5;
			display: flex;
			gap: 0.25rem;
			margin-inline: calc(var(--gutter) * -1);
			padding: 0.5rem var(--gutter);
			overflow-x: auto;
			background: var(--bg);
			white-space: nowrap;
		}

		nav .cursor {
			display: none;
		}
	}

	@media print {
		header {
			padding: 0 0 1rem;
		}

		.layout {
			display: block;
			padding-top: 1rem;
		}

		.sections {
			gap: 1.5rem;
		}
	}
</style>
