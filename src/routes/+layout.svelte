<script lang="ts">
	import { resolve } from '$app/paths';
	import favicon from '#lib/assets/favicon.svg';
	import { site } from '#lib/site.ts';
	import '../app.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="page">
	<header>
		<a class="brand" href={resolve('/')}>
			<span class="mark" aria-hidden="true">▶</span>
			{site.name}
		</a>
	</header>

	<main>
		{@render children()}
	</main>

	<footer>
		<p>
			No accounts, no telemetry, no ads. Cards are written by players.
			{#if site.repoUrl}
				<a href={site.repoUrl} rel="external noopener noreferrer">Source and contributing</a>
			{/if}
		</p>
	</footer>
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		max-width: var(--page);
		min-height: 100vh;
		min-height: 100dvh;
		margin: 0 auto;
		padding: 0 1.25rem;
	}

	header {
		padding: 1.25rem 0;
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		color: var(--text);
		font-family: var(--mono);
		font-size: 0.95rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-decoration: none;
		text-transform: uppercase;
	}

	.mark {
		color: var(--accent);
		font-size: 0.8em;
	}

	main {
		flex: 1;
		padding-bottom: 3rem;
	}

	footer {
		padding: 1.25rem 0 2rem;
		border-top: 1px solid var(--border);
		color: var(--muted);
		font-size: 0.85rem;
	}

	footer p {
		margin: 0;
	}
</style>
