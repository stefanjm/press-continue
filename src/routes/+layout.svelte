<script lang="ts">
	import '@fontsource-variable/bricolage-grotesque/wght.css';
	import '@fontsource-variable/geist/wght.css';
	import '@fontsource-variable/geist-mono/wght.css';
	import '../app.css';
	import bodyFont from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url';
	import displayFont from '@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2?url';
	import { goto, onNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import favicon from '#lib/assets/favicon.svg';
	import Icon from '#lib/components/Icon.svelte';
	import Settings from '#lib/components/Settings.svelte';
	import { site } from '#lib/site.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const onHome = $derived(page.route.id === '/');

	// Cross-fade between pages where the browser supports it.
	onNavigate((navigation) => {
		if (!document.startViewTransition) return;
		return new Promise((done) => {
			document.startViewTransition(async () => {
				done();
				await navigation.complete;
			});
		});
	});

	// "/" jumps to search from anywhere, as on most sites with a search box.
	function shortcuts(event: KeyboardEvent) {
		if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
		const target = event.target as HTMLElement;
		if (target.closest('input, textarea, select, [contenteditable]')) return;
		event.preventDefault();
		if (onHome) document.getElementById('search')?.focus();
		else void goto(resolve('/#search'));
	}
</script>

<svelte:window onkeydown={shortcuts} />

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="preload" as="font" type="font/woff2" href={bodyFont} crossorigin="anonymous" />
	<link rel="preload" as="font" type="font/woff2" href={displayFont} crossorigin="anonymous" />
	<meta property="og:site_name" content={site.name} />
	<meta property="og:type" content="website" />
</svelte:head>

<a class="skip" href="#main">Skip to content</a>

<header class="no-print">
	<div class="bar">
		<a class="brand" href={resolve('/')}>
			<span class="mark" aria-hidden="true"></span>
			{site.name}
		</a>

		<nav aria-label="Site">
			{#if !onHome}
				<a class="search-link" href={resolve('/#search')}>
					<Icon name="search" size={16} />
					<span>Search</span>
					<kbd>/</kbd>
				</a>
			{/if}
			{#if site.repoUrl}
				<a class="text-link" href={site.repoUrl} rel="external noopener noreferrer">GitHub</a>
			{/if}
			<Settings />
		</nav>
	</div>
</header>

<main id="main">
	{@render children()}
</main>

<footer class="no-print">
	<div class="foot">
		<p>
			<strong>{site.name}</strong> has no accounts, no tracking and no ads. Your settings stay in this
			browser.
		</p>
		{#if site.repoUrl}
			<ul>
				<li>
					<a href="{site.repoUrl}/blob/main/CONTRIBUTING.md" rel="external noopener noreferrer">
						Write a card
					</a>
				</li>
				<li>
					<a href={site.repoUrl} rel="external noopener noreferrer">Source code</a>
				</li>
				<li>
					<a href="{site.repoUrl}#licence" rel="external noopener noreferrer">Licences</a>
				</li>
			</ul>
		{/if}
	</div>
</footer>

<style>
	.skip {
		position: absolute;
		top: 0.5rem;
		left: 0.5rem;
		z-index: 20;
		padding: 0.5rem 0.9rem;
		border-radius: 8px;
		background: var(--accent-strong);
		color: var(--on-strong);
		font-weight: 600;
		text-decoration: none;
		transform: translateY(-200%);
	}

	.skip:focus {
		transform: none;
	}

	header {
		position: sticky;
		top: 0;
		z-index: 10;
		border-bottom: 1px solid var(--line);
		background: color-mix(in srgb, var(--bg) 82%, transparent);
		backdrop-filter: blur(12px);
	}

	.bar,
	.foot,
	main {
		width: 100%;
		max-width: var(--page);
		margin-inline: auto;
		padding-inline: var(--gutter);
	}

	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		height: 3.75rem;
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		font-family: var(--display);
		font-size: 1.15rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		text-decoration: none;
		white-space: nowrap;
	}

	/* The "continue" cursor: the same triangle marks the selected row and the current section. */
	.mark {
		display: grid;
		place-items: center;
		width: 1.6rem;
		height: 1.6rem;
		border-radius: 6px;
		background: var(--accent-strong);
	}

	.mark::before {
		content: '';
		width: 0;
		height: 0;
		margin-left: 2px;
		border-block: 0.32rem solid transparent;
		border-left: 0.52rem solid var(--on-strong);
	}

	nav {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}

	.text-link,
	.search-link {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0.4rem 0.7rem;
		border-radius: 8px;
		color: var(--muted);
		font-size: 0.9375rem;
		text-decoration: none;
	}

	.text-link:hover,
	.search-link:hover {
		background: var(--raised);
		color: var(--text);
	}

	.search-link kbd {
		min-width: 1.5em;
		padding-inline: 0.35em;
		box-shadow: none;
	}

	main {
		min-height: calc(100dvh - 3.75rem - 9rem);
		padding-bottom: 5rem;
	}

	footer {
		border-top: 1px solid var(--line);
		color: var(--muted);
		font-size: 0.9375rem;
	}

	.foot {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.75rem 2rem;
		padding-block: 1.75rem 2.5rem;
	}

	.foot p {
		max-width: 34rem;
		margin: 0;
	}

	.foot strong {
		color: var(--text);
		font-weight: 600;
	}

	.foot ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1.5rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.foot a {
		text-decoration: none;
	}

	.foot a:hover {
		color: var(--text);
		text-decoration: underline;
	}

	/* On a phone the header keeps only icons; the source link is still in the footer. */
	@media (max-width: 30rem) {
		.text-link,
		.search-link span,
		.search-link kbd {
			display: none;
		}
	}
</style>
