# Svelte OS Themes

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Open-0ea5e9)](https://svelte-os-themes.vercel.app)

Light, dark and system themes for Svelte 5 and SvelteKit. The provider applies the saved color before hydration, syncs choices across tabs, and works in memory when storage is unavailable. Svelte is the only peer dependency.

## Installation

```bash
npm install svelte-os-themes
```

## Usage

Wrap your SvelteKit root layout in `ThemeProvider`. The `system` prop enables live updates when the OS color scheme changes.

```svelte
<!-- +layout.svelte -->
<script>
  import { ThemeProvider } from 'svelte-os-themes';

  let { children } = $props();
</script>

<ThemeProvider system>
  {@render children()}
</ThemeProvider>
```

Call `useTheme()` in a child component. Read `theme.current` for the selected preference and `theme.resolved` for the color applied to the page.

```svelte
<!-- +page.svelte -->
<script>
  import { useTheme } from 'svelte-os-themes';

  const theme = useTheme();
</script>

<button type="button" aria-pressed={theme.current === 'light'} onclick={() => (theme.current = 'light')}>Light</button>
<button type="button" aria-pressed={theme.current === 'dark'} onclick={() => (theme.current = 'dark')}>Dark</button>
<button type="button" aria-pressed={theme.current === 'system'} onclick={() => (theme.current = 'system')}>System</button>
<output>Active color: {theme.resolved}</output>
```

### How the initial theme is chosen

On first mount, the provider reads `localStorage` without writing to it. A saved preference takes priority over `fallback`. If the value is missing, invalid, or inaccessible, the provider uses `fallback` (default: `'system'`).

With the default fallback, these are the values after hydration:

| Saved preference | OS color | `theme.current` | `theme.resolved` |
| --- | --- | --- | --- |
| Missing or invalid | Dark | `'system'` | `'dark'` |
| Missing or invalid | Light | `'system'` | `'light'` |
| `'light'` | Dark | `'light'` | `'light'` |
| `'dark'` | Light | `'dark'` | `'dark'` |
| `'system'` | Dark | `'system'` | `'dark'` |

With `<ThemeProvider system>`, an OS change updates `theme.resolved` while `theme.current` stays `'system'`. Choosing Light or Dark overrides the OS until the user selects System again.

### Styling

The provider adds `dark` or `light` to `<html>`. Use `.dark` in CSS or add the following to your Tailwind CSS v4 stylesheet:

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));
```

For `attribute="data-theme"`, target `[data-theme="dark"]` instead of `.dark`.

### Server rendering and CSP

Place one provider in the root layout. During SSR, `current` uses the fallback. The inline head script applies the browser's color before hydration. Use CSS for initial colors and icons; theme-dependent text can change on hydration. Client-only rendering cannot run this script before the first paint.

For a nonce-based Content Security Policy, pass `nonce={data.nonce}` from your request-specific layout data. Allow that same server-generated nonce in `script-src` and `style-src`. Never reuse a fixed nonce in prerendered HTML. Set `disableTransitionOnChange={false}` to skip temporary style injection.

## API

### ThemeProvider

`ThemeProvider` accepts the following props:

- `fallback`

  The default theme to use when no theme is set in storage.

  accepted values: `'light'`, `'dark'`, `'system'`<br/>
  default value: `'system'`

- `attribute`

  The attribute to set on the `html` element.

  accepted values: `'class'`, `data-${string}`<br/>
  default value: `'class'`

- `storageKey`

  The key to use when storing the theme in `localStorage`.

  accepted values: `<string>`<br/>
  default value: `'theme'`

- `system`

  Track live OS changes while `current` is `'system'`. With this off, System still reads the OS color when selected. Explicit light and dark choices always take precedence.

  accepted values: `true`, `false`<br/>
  default value: `false`

- `colorScheme`

  Whether to add/update the `html`'s `color-scheme`.

  accepted values: `true`, `false`<br/>
  default value: `true`

- `disableTransitionOnChange`

  Suppress CSS transitions for one frame when switching themes. Defaults to `true`.

- `nonce`

  The nonce to use for the injected script and transition-suppression style.

  accepted values: `<string>`<br/>
  default value: `undefined`

### useTheme

`useTheme` does not accept any arguments and returns an object with the following properties.

`useTheme` must be called in a descendant of `ThemeProvider`.

- `current`

  The selected preference: `'light'`, `'dark'` or `'system'`. Assign `null` or `undefined` to select the fallback. Changes are saved to localStorage when available. Removing the key or clearing storage in another tab restores the fallback.

- `resolved`

  The read-only color currently applied: `'light'` or `'dark'`. When `theme.current` is `'system'`, `theme.resolved` defaults to `'light'` during SSR and reflects the OS color after hydration.

- `toggle()`

  Select and save the opposite of `theme.resolved`. This leaves system mode. Assign `theme.current = 'system'` to follow the OS again.

  ```svelte
  <button type="button" onclick={theme.toggle}>Toggle theme</button>
  ```

### parseTheme

`parseTheme` is a helper function that parses any value into a valid theme.

```js
import { parseTheme } from 'svelte-os-themes';

console.log(parseTheme('LIGHT')); // 'light'
console.log(parseTheme('invalid')); // undefined
console.log(parseTheme('invalid', 'dark')); // 'dark'
```

## Development

```sh
pnpm install
pnpm check
pnpm build
pnpm exec playwright install chromium
pnpm test
```

The [Playwright E2E suite](tests/ThemeProvider.spec.ts) runs against the production preview. Rebuild after changing the source. The first-mount cases check the HTML class, CSS `color-scheme`, selected preference, resolved color, and unchanged storage. The suite also covers the pre-hydration script, OS changes, toggling, persistence, blocked storage, and cross-tab sync.
