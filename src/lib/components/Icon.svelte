<script lang="ts">
	// Stroke icons on a 24 by 24 grid, drawn here so nothing is loaded from elsewhere.
	const icons = {
		search: ['M4 11a7 7 0 1 0 14 0a7 7 0 1 0-14 0', 'm20 20-3.6-3.6'],
		sun: [
			'M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
			'M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'
		],
		moon: ['M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z'],
		settings: [
			'M4 7h9M17 7h3M4 17h3M11 17h9',
			'M13 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
			'M7 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0'
		],
		back: ['M19 12H5', 'm12 19-7-7 7-7'],
		external: ['M7 17 17 7', 'M8 7h9v9'],
		print: [
			'M6 9V3h12v6',
			'M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2',
			'M6 14h12v7H6z'
		]
	} as const;

	let { name, size = 18 }: { name: keyof typeof icons; size?: number } = $props();
</script>

<svg
	viewBox="0 0 24 24"
	width={size}
	height={size}
	fill="none"
	stroke="currentColor"
	stroke-width="2"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
>
	{#each icons[name] as d (d)}
		<path {d} />
	{/each}
</svg>

<style>
	svg {
		display: block;
		flex: none;
	}
</style>
