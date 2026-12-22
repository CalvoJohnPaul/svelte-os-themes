import {parseTheme} from './parseTheme.js';
import type {Theme} from './types.js';

export interface CreateThemeOptions {
	/** Preference used without a saved value. Defaults to system. */
	fallback?: Theme;
	/** Root element selector. Defaults to class. */
	attribute?: 'class' | `data-${string}`;
	/** localStorage key. Defaults to theme. */
	storageKey?: string;
	/** Follow OS changes while the preference is system. Defaults to false. */
	system?: boolean;
	/** Set the root color-scheme property. Defaults to true. */
	colorScheme?: boolean;
	/** Suppress CSS transitions during theme changes. Defaults to true. */
	disableTransitionOnChange?: boolean;
	/** CSP nonce for the initialization script and temporary style. */
	nonce?: string;
}

export interface CreateThemeReturn {
	/** Selected preference. Assign null or undefined to select the fallback. */
	get current(): Theme;
	set current(value: Theme | null | undefined);
	/** Effective color. System defaults to light during SSR. */
	get resolved(): 'light' | 'dark';
	/** Select the opposite of the effective color, leaving system mode. */
	toggle(): void;
}

function suppressTransitions(nonce?: string) {
	const style = document.createElement('style');

	if (nonce) {
		style.nonce = nonce;
	}

	style.textContent = '*,*::before,*::after{transition:none!important}';
	document.head.append(style);

	let frame = requestAnimationFrame(() => {
		frame = requestAnimationFrame(() => {
			style.remove();
		});
	});

	return () => {
		cancelAnimationFrame(frame);
		style.remove();
	};
}

export function createTheme(options: () => CreateThemeOptions): CreateThemeReturn {
	const key = $derived(options().storageKey ?? 'theme');
	const fallback = $derived(options().fallback ?? 'system');
	let current = $derived(fallback);
	let dark = $state(false);
	const resolved = $derived(current === 'system' ? (dark ? 'dark' : 'light') : current);

	$effect.pre(() => {
		const storageKey = key;
		const defaultTheme = fallback;

		try {
			current = parseTheme(localStorage.getItem(storageKey), defaultTheme);
		} catch {
			current = defaultTheme;
		}

		function sync(event: StorageEvent) {
			if (event.key !== null && event.key !== storageKey) {
				return;
			}

			if (event.storageArea !== localStorage) {
				return;
			}

			current = parseTheme(event.newValue, defaultTheme);
		}

		window.addEventListener('storage', sync);

		return () => {
			window.removeEventListener('storage', sync);
		};
	});

	const isSystem = $derived(current === 'system');

	$effect.pre(() => {
		if (!isSystem) {
			return;
		}

		const query = window.matchMedia('(prefers-color-scheme: dark)');
		const update = () => {
			dark = query.matches;
		};

		update();

		if (!options().system) {
			return;
		}

		query.addEventListener('change', update);

		return () => {
			query.removeEventListener('change', update);
		};
	});

	$effect(() => {
		const {
			attribute = 'class',
			colorScheme = true,
			disableTransitionOnChange = true,
			nonce,
		} = options();

		const html = document.documentElement;
		const other = resolved === 'dark' ? 'light' : 'dark';
		const change =
			attribute === 'class'
				? !html.classList.contains(resolved) || html.classList.contains(other)
				: html.getAttribute(attribute) !== resolved;
		const scheme = colorScheme && html.style.colorScheme !== resolved;

		if (!change && !scheme) {
			return;
		}

		const cleanup = disableTransitionOnChange ? suppressTransitions(nonce) : undefined;

		if (change) {
			if (attribute === 'class') {
				html.classList.remove(other);
				html.classList.add(resolved);
			} else {
				html.setAttribute(attribute, resolved);
			}
		}

		if (scheme) {
			html.style.colorScheme = resolved;
		}

		return cleanup;
	});

	function select(value: Theme) {
		if (current === value) {
			return;
		}

		current = value;

		try {
			localStorage.setItem(key, value);
		} catch {
			// Storage may be blocked or full. Keep the in-memory preference.
		}
	}

	return {
		get current(): Theme {
			return current;
		},
		set current(value: Theme | null | undefined) {
			select(value ?? fallback);
		},
		get resolved() {
			return resolved;
		},
		toggle() {
			select(resolved === 'dark' ? 'light' : 'dark');
		},
	};
}
