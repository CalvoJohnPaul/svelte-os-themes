# Svelte OS Themes

Add light, dark, and system themes to a Svelte 5 or SvelteKit app. The provider remembers the user's choice, syncs it across tabs, and applies it before hydration on server-rendered pages.

[npm](https://www.npmjs.com/package/svelte-os-themes) · [Quick start](#quick-start) · [API](#api) · [Development](#development)

## Quick start

Requires Svelte 5.40 or later in the 5.x series. Svelte is the only peer dependency.

```sh
npm install svelte-os-themes
```

### 1. Wrap your app

Place `ThemeProvider` in your root layout. In a plain Svelte app, wrap your component tree in `App.svelte`.

```svelte
<!-- src/routes/+layout.svelte -->
<script>
  import { ThemeProvider } from 'svelte-os-themes';

  let { children } = $props();
</script>

<ThemeProvider system>
  {@render children()}
</ThemeProvider>
```

The default preference is `'system'`. The `system` prop also listens for OS changes while that preference is selected.

### 2. Add a theme switcher

Call `useTheme()` in a child of the provider. Use `current` to highlight the user's choice and `resolved` to show the color in effect.

```svelte
<!-- src/lib/ThemeSwitcher.svelte -->
<script lang="ts">
  import { useTheme, type Theme } from 'svelte-os-themes';

  const theme = useTheme();
  const choices: Theme[] = ['light', 'dark', 'system'];
</script>

<fieldset>
  <legend>Theme</legend>
  {#each choices as choice}
    <button
      type="button"
      aria-pressed={theme.current === choice}
      onclick={() => (theme.current = choice)}
    >
      {choice}
    </button>
  {/each}
</fieldset>

<output>Active color: {theme.resolved}</output>
```

### 3. Style your page

By default, the provider adds `light` or `dark` to `<html>`. Put your colors in a global stylesheet:

```css
html.light {
  background: #fafafa;
  color: #171717;
}

html.dark {
  background: #171717;
  color: #fafafa;
}
```

If you prefer a data attribute, use `<ThemeProvider system attribute="data-theme">` and target `[data-theme="dark"]` in your CSS.

## How theme selection works

The provider reads `localStorage` on first mount without writing to it. A valid saved preference takes priority over `fallback`. If the value is missing, invalid, or inaccessible, the provider uses the fallback.

With the default fallback, these are the values after hydration:

| Saved preference | OS color | `theme.current` | `theme.resolved` |
| --- | --- | --- | --- |
| Missing or invalid | Dark | `'system'` | `'dark'` |
| `'system'` | Light | `'system'` | `'light'` |
| `'light'` | Dark | `'light'` | `'light'` |
| `'dark'` | Light | `'dark'` | `'dark'` |

With `<ThemeProvider system>`, switching the OS from light to dark changes `resolved` while `current` stays `'system'`. An explicit light or dark choice takes precedence until the user selects System again.

Changes sync across tabs on the same origin. Removing the storage key or clearing storage in another tab restores the fallback. If storage is blocked, the switcher still works in memory.

## API

### `ThemeProvider`

All props are optional.

| Prop | Default | Behavior |
| --- | --- | --- |
| `fallback` | `'system'` | Preference to use without a valid saved value: `'light'`, `'dark'`, or `'system'`. |
| `system` | `false` | Listen for OS changes while System is selected. When disabled, System still reads the OS color when selected. |
| `attribute` | `'class'` | Apply the color through a class or a `data-*` attribute on `<html>`. |
| `storageKey` | `'theme'` | Key used to read and save the preference in `localStorage`. |
| `colorScheme` | `true` | Set the CSS `color-scheme` property on `<html>` so browser controls match the theme. |
| `disableTransitionOnChange` | `true` | Temporarily suppress CSS transitions when the color changes. |
| `nonce` | `undefined` | CSP nonce for the inline script and temporary style element. |

### `useTheme()`

Call this during component initialization. Keep the returned object and read its properties directly so Svelte tracks changes.

| Member | Description |
| --- | --- |
| `theme.current` | Read or set `'light'`, `'dark'`, or `'system'`. Assign `null` or `undefined` to select the fallback. |
| `theme.resolved` | Read-only active color: `'light'` or `'dark'`. |
| `theme.toggle()` | Save the opposite of the active color as an explicit preference. This exits system mode. |

For a two-way switch, use `toggle()` directly as the click handler:

```svelte
<button type="button" onclick={theme.toggle}>Toggle theme</button>
<button type="button" onclick={() => (theme.current = 'system')}>Use system</button>
```

### `parseTheme(value, fallback?)`

Normalize an unknown value before using it as a theme. Strings are trimmed and matched case-insensitively.

```ts
import { parseTheme } from 'svelte-os-themes';

parseTheme(' DARK ');           // 'dark'
parseTheme('invalid');          // undefined
parseTheme(null, 'system');     // 'system'
```

## Server rendering and CSP

During SSR, `current` uses the fallback and `'system'` resolves to `'light'`. The inline script in `<head>` applies the browser's color before hydration. Theme-dependent text can still change during hydration, so use CSS for colors and icons that need to match on first paint. In a client-only app, the provider runs when the app mounts.

For a nonce-based Content Security Policy, pass a fresh server-generated nonce to `ThemeProvider` on each request and allow it in `script-src` and `style-src`. Never reuse a fixed nonce in prerendered HTML. Set `disableTransitionOnChange={false}` to skip temporary style injection.

## Development

Run the local playground for manual testing:

```sh
pnpm install
pnpm dev
```

To run the Playwright tests, install Chromium once and build the production preview:

```sh
pnpm exec playwright install --only-shell chromium
pnpm check
pnpm build
pnpm test
```

## License

[MIT](LICENSE)
