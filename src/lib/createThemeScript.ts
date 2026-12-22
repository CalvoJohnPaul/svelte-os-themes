import type {CreateThemeOptions} from './createTheme.svelte.js';

export function createThemeScript({
	storageKey = 'theme',
	attribute = 'class',
	fallback = 'system',
	colorScheme = true,
	nonce,
}: CreateThemeOptions) {
	const args = JSON.stringify([storageKey, attribute, fallback, colorScheme]).replaceAll(
		'<',
		'\\u003c',
	);

	const attr = nonce
		? ` nonce="${nonce.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')}"`
		: '';

	return `<script${attr}>(function(k,a,t,c){
		let h=document.documentElement,s;
		try{s=localStorage.getItem(k)?.trim().toLowerCase()}catch{}
		if(['dark','light','system'].includes(s))t=s;
		if(t==='system')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
		if(a==='class'){h.classList.remove(t==='dark'?'light':'dark');h.classList.add(t)}
		else h.setAttribute(a,t);
		if(c)h.style.colorScheme=t
	})(...${args})</script>`.replace(/\n\t*/g, '');
}
