<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { site } from '#lib/site.ts';
</script>

<svelte:head>
	<title>{page.status === 404 ? 'Not found' : 'Error'} · {site.name}</title>
</svelte:head>

<h1>{page.status === 404 ? 'Nothing here' : 'Something went wrong'}</h1>
<p>
	{page.status === 404
		? 'There is no page at this address. The game may not have a card yet.'
		: page.error?.message}
</p>
<p><a href={resolve('/')}>Search all games</a></p>
