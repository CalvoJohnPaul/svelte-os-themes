import type {CreateThemeReturn} from './createTheme.svelte.ts';
import {getThemeContext} from './ThemeContext.svelte.ts';

export interface UseThemeReturn extends CreateThemeReturn {}

export function useTheme(): UseThemeReturn {
	return getThemeContext();
}
