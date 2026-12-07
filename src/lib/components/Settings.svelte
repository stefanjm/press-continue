<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import { applySettings, settings, toggleTheme } from '#lib/settings.svelte.ts';

	const themes = [
		{ value: 'system', label: 'System' },
		{ value: 'light', label: 'Light' },
		{ value: 'dark', label: 'Dark' }
	] as const;

	const textSizes = [
		{ value: 'md', label: 'Default' },
		{ value: 'lg', label: 'Large' },
		{ value: 'xl', label: 'Larger' }
	] as const;

	$effect(applySettings);
</script>

<button
	class="icon-button theme-toggle"
	type="button"
	aria-label="Switch between light and dark"
	title="Switch between light and dark"
	onclick={toggleTheme}
>
	<span class="in-light"><Icon name="moon" /></span>
	<span class="in-dark"><Icon name="sun" /></span>
</button>

<button
	class="icon-button"
	type="button"
	aria-label="Settings"
	title="Settings"
	popovertarget="settings"
>
	<Icon name="settings" />
</button>

<div id="settings" class="panel" popover>
	<fieldset>
		<legend>Theme</legend>
		<div class="segmented">
			{#each themes as option (option.value)}
				<label>
					<input
						id="theme-{option.value}"
						type="radio"
						name="theme"
						value={option.value}
						bind:group={settings.theme}
					/>
					<span>{option.label}</span>
				</label>
			{/each}
		</div>
	</fieldset>

	<fieldset>
		<legend>Text size</legend>
		<div class="segmented">
			{#each textSizes as option (option.value)}
				<label>
					<input
						id="text-{option.value}"
						type="radio"
						name="text-size"
						value={option.value}
						bind:group={settings.textSize}
					/>
					<span>{option.label}</span>
				</label>
			{/each}
		</div>
	</fieldset>

	<p>Saved in this browser only.</p>
</div>

<style>
	/* Which icon shows follows the theme in CSS, so it is right before any script runs. */
	.in-dark {
		display: none;
	}

	:global(:root[data-theme='dark']) .in-light {
		display: none;
	}

	:global(:root[data-theme='dark']) .in-dark {
		display: block;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .in-light {
			display: none;
		}

		:global(:root:not([data-theme='light'])) .in-dark {
			display: block;
		}
	}

	.panel {
		position: fixed;
		inset: 4rem max(1.25rem, calc((100vw - var(--page)) / 2 + 1.25rem)) auto auto;
		width: min(19rem, calc(100vw - 2.5rem));
		margin: 0;
		padding: 1.1rem;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--text);
		box-shadow: 0 12px 32px -12px rgb(0 0 0 / 0.35);
	}

	.panel:popover-open {
		display: grid;
		gap: 1.1rem;
	}

	fieldset {
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}

	legend {
		margin-bottom: 0.5rem;
		padding: 0;
		font-size: 0.875rem;
		font-weight: 600;
	}

	.segmented {
		display: grid;
		grid-auto-columns: 1fr;
		grid-auto-flow: column;
		gap: 2px;
		padding: 3px;
		border-radius: 9px;
		background: var(--raised);
	}

	label {
		position: relative;
		display: block;
	}

	input {
		position: absolute;
		inset: 0;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}

	label span {
		display: block;
		padding: 0.4rem 0.25rem;
		border-radius: 7px;
		color: var(--muted);
		font-size: 0.875rem;
		text-align: center;
	}

	input:checked + span {
		background: light-dark(#ffffff, #3b4350);
		color: var(--text);
		font-weight: 600;
		box-shadow: 0 1px 2px rgb(0 0 0 / 0.18);
	}

	input:focus-visible + span {
		outline: 2px solid var(--accent-strong);
		outline-offset: 1px;
	}

	p {
		margin: 0;
		color: var(--muted);
		font-size: 0.8125rem;
	}
</style>
