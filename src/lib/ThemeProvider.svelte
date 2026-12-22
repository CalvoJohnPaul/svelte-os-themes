<script lang="ts" module>
import {type Snippet} from 'svelte';
import type {CreateThemeOptions} from './createTheme.svelte.js';
import {createTheme} from './createTheme.svelte.js';
import {createThemeScript} from './createThemeScript.js';
import {setThemeContext} from './ThemeContext.svelte.js';

export interface ThemeProviderProps extends CreateThemeOptions {
	children?: Snippet;
}
</script>

<script lang="ts">
let {children, ...props}: ThemeProviderProps = $props();

setThemeContext(createTheme(() => props));
</script>

<svelte:head>{@html createThemeScript(props)}</svelte:head>

{@render children?.()}
