<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { site } from '#lib/site.ts';

	const missing = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{missing ? 'Not found' : 'Error'} · {site.name}</title>
</svelte:head>

<section>
	<p class="code">{page.status}</p>
	<h1>{missing ? 'Nothing here' : 'Something went wrong'}</h1>
	<p>
		{missing
			? 'There is no page at this address. The game may not have a card yet.'
			: page.error?.message}
	</p>
	<p><a class="button" href={resolve('/')}>Search all games</a></p>
</section>

<style>
	section {
		padding: clamp(3rem, 10vw, 6rem) 0;
	}

	.code {
		margin: 0 0 0.75rem;
		color: var(--muted);
		font-family: var(--mono);
		font-size: 0.875rem;
	}

	h1 {
		font-size: clamp(2.6rem, 9vw, 4.5rem);
		letter-spacing: -0.04em;
	}

	p {
		max-width: 30rem;
		margin: 1.25rem 0 0;
		color: var(--muted);
		font-size: 1.15rem;
	}

	.button {
		display: inline-block;
		margin-top: 0.75rem;
		padding: 0.7rem 1.2rem;
		border-radius: var(--radius);
		background: var(--accent-strong);
		color: var(--on-strong);
		font-size: 1rem;
		font-weight: 600;
		text-decoration: none;
	}
</style>
