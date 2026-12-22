<script lang="ts">
import {useTheme} from '../lib/index.js';

const theme = useTheme();
const choices = ['light', 'dark', 'system'] as const;
</script>

<main>
	{#each choices as choice (choice)}
		<button
			type="button"
			aria-pressed={theme.current === choice}
			onclick={() => (theme.current = choice)}
		>
			{choice}
		</button>
	{/each}
	<button type="button" onclick={theme.toggle}>Toggle</button>
	<output>{theme.resolved}</output>
</main>

<style>
main {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 0.75rem;
	padding: 1.5rem;
	font:
		0.9375rem system-ui,
		sans-serif;
}

button {
	padding: 0.65rem 1.1rem;
	border: 1px solid color-mix(in srgb, CanvasText 25%, Canvas);
	border-radius: 0.5rem;
	background: Canvas;
	color: CanvasText;
	font: inherit;
	font-weight: 500;
	text-transform: capitalize;
	cursor: pointer;
}

button[aria-pressed="true"] {
	border-color: CanvasText;
	background: CanvasText;
	color: Canvas;
}
</style>
