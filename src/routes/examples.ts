export const layout = `<script>
  import { ThemeProvider } from 'svelte-os-themes';
  let { children } = $props();
</script>

<ThemeProvider system>
  {@render children()}
</ThemeProvider>`;

export const switcher = `<script>
  import { useTheme } from 'svelte-os-themes';
  const theme = useTheme();
</script>

<button type="button" onclick={() => (theme.current = 'light')}>Light</button>
<button type="button" onclick={() => (theme.current = 'dark')}>Dark</button>
<button type="button" onclick={() => (theme.current = 'system')}>System</button>`;
