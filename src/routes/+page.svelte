<script lang="ts">
import {useTheme} from '../lib/index.js';
import {layout, switcher} from './examples.js';
import LaptopIcon from './LaptopIcon.svelte';
import MoonIcon from './MoonIcon.svelte';
import SunIcon from './SunIcon.svelte';

const theme = useTheme();
const choices = [
	{label: 'Light', value: 'light', Icon: SunIcon},
	{label: 'Dark', value: 'dark', Icon: MoonIcon},
	{label: 'System', value: 'system', Icon: LaptopIcon},
] as const;
const title = 'Svelte OS Themes — Dark mode for Svelte 5 and SvelteKit';
const description =
	'Try light, dark and system themes. Add a theme switcher to SvelteKit with local storage, cross-tab sync and a script that applies your theme before hydration.';
const url = 'https://svelte-os-themes.vercel.app/';
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description}>
	<link rel="canonical" href={url}>
	<meta property="og:title" content={title}>
	<meta property="og:description" content={description}>
	<meta property="og:url" content={url}>
	<meta property="og:type" content="website">
	<meta name="twitter:card" content="summary">
	<meta name="twitter:title" content={title}>
	<meta name="twitter:description" content={description}>
</svelte:head>

<div class="mx-auto max-w-3xl px-5 sm:px-10">
	<header
		class="flex items-center justify-between border-b border-stone-500/25 py-6 text-sm font-medium"
	>
		<span class="flex items-center gap-2">
			<span
				class="size-5 rounded-full border-2 border-current bg-linear-to-r from-current from-50% to-transparent to-50%"
			></span>
			Svelte OS Themes
		</span>
		<nav class="flex gap-5">
			<a href="https://www.npmjs.com/package/svelte-os-themes">npm</a>
			<a href="https://github.com/CalvoJohnPaul/svelte-os-themes">GitHub ↗</a>
		</nav>
	</header>
	<main class="py-14 sm:py-20">
		<h1 class="text-4xl font-semibold tracking-tight sm:text-6xl">
			Dark mode for Svelte<span class="text-orange-600">.</span>
		</h1>
		<p class="mt-5 max-w-xl text-lg leading-relaxed text-stone-600 dark:text-stone-400">
			Follow the system theme or let people choose. Svelte OS Themes remembers their preference
			across tabs and applies it before SvelteKit hydrates.
		</p>
		<section
			aria-label="Theme playground"
			class="my-10 rounded-2xl border border-stone-500/25 bg-white p-5 shadow-sm sm:p-8 dark:bg-stone-900"
		>
			<div class="grid grid-cols-3 gap-1 rounded-xl bg-stone-100 p-1 dark:bg-stone-800">
				{#each choices as {Icon, label, value} (value)}
					<button
						type="button"
						aria-pressed={theme.current === value}
						onclick={() => (theme.current = value)}
						class="flex flex-col items-center justify-center gap-2 rounded-lg py-3 text-sm font-medium hover:underline aria-pressed:bg-white aria-pressed:shadow-sm sm:flex-row dark:aria-pressed:bg-stone-700"
					>
						<Icon aria-hidden="true" />{label}
					</button>
				{/each}
			</div>
			<div class="mt-5 flex items-center justify-between gap-2 text-sm">
				<output>Active color: <strong>{theme.resolved}</strong></output>
				<button type="button" class="underline underline-offset-4" onclick={theme.toggle}>
					Toggle theme
				</button>
			</div>
		</section>
		<h2>Install</h2>
		<pre><code>npm install svelte-os-themes</code></pre>
		<h2>Set up SvelteKit</h2>
		<p>
			Wrap your root <code>+layout.svelte</code> in the provider. The <code>system</code> option
			listens for OS changes while System is selected.
		</p>
		<pre><code>{layout}</code></pre>
		<h2>Add a switch</h2>
		<p>
			Call <code>useTheme()</code> in a child component. Set <code>theme.current</code> to
			<code>'system'</code> to follow the OS again.
		</p>
		<pre><code>{switcher}</code></pre>
		<h2>Style your app</h2>
		<p>
			The provider adds <code>dark</code> or <code>light</code> to the HTML element. For Tailwind
			CSS v4, add this variant to your stylesheet:
		</p>
		<pre><code>@custom-variant dark (&amp;:where(.dark, .dark *));</code></pre>
		<a
			class="font-medium underline underline-offset-4"
			href="https://github.com/CalvoJohnPaul/svelte-os-themes#api"
			>Read the full API reference ↗</a
		>
	</main>
</div>

<style>
h2 {
	margin: 2.5rem 0 0.75rem;
	font-size: 1.5rem;
	font-weight: 600;
	letter-spacing: -0.03em;
}
p {
	line-height: 1.75;
}
pre {
	margin: 1rem 0 2rem;
	overflow-x: auto;
	padding: 1.25rem;
	border-radius: 0.75rem;
	background: #201e1d;
	color: #fff7ed;
	font-size: 0.875rem;
	line-height: 1.7;
}
a:hover {
	text-decoration: underline;
}
</style>
