import {expect, test} from '@playwright/test';

test.use({colorScheme: 'light'});

for (const [stored, os, selected, color] of [
	[null, 'light', 'System', 'light'],
	[null, 'dark', 'System', 'dark'],
	['light', 'dark', 'Light', 'light'],
	['dark', 'light', 'Dark', 'dark'],
	['system', 'dark', 'System', 'dark'],
	['invalid', 'dark', 'System', 'dark'],
] as const) {
	test(`first mount: ${stored ?? 'no preference'} on a ${os} OS`, async ({page}) => {
		await page.emulateMedia({colorScheme: os});
		await page.addInitScript((value) => {
			if (value !== null) localStorage.setItem('theme', value);
		}, stored);
		await page.goto('/', {waitUntil: 'networkidle'});

		const root = page.locator('html');
		await expect(root).toHaveClass(new RegExp(`\\b${color}\\b`));
		await expect(root).toHaveCSS('color-scheme', color);
		await expect(page.getByRole('button', {pressed: true})).toHaveAccessibleName(selected);
		await expect(page.locator('output')).toHaveText(`Active color: ${color}`);
		expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe(stored);
	});
}

test('system follows the OS, while an explicit selection persists', async ({page}) => {
	await page.goto('/', {waitUntil: 'networkidle'});
	const system = page.getByRole('button', {name: 'System'});
	const root = page.locator('html');
	await page.emulateMedia({colorScheme: 'dark'});
	await expect(root).toHaveCSS('color-scheme', 'dark');
	await expect(system).toHaveAttribute('aria-pressed', 'true');
	await expect(page.locator('output')).toHaveText('Active color: dark');
	expect(await page.evaluate(() => localStorage.getItem('theme'))).toBeNull();
	await page.getByRole('button', {name: 'Toggle theme'}).click();
	await expect(page.getByRole('button', {name: 'Light'})).toHaveAttribute('aria-pressed', 'true');
	expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('light');
	await expect(page.locator('output')).toHaveText('Active color: light');
	await expect(root).toHaveCSS('color-scheme', 'light');
	await page.emulateMedia({colorScheme: 'light'});
	await page.emulateMedia({colorScheme: 'dark'});
	await page.reload({waitUntil: 'networkidle'});
	await expect(root).toHaveCSS('color-scheme', 'light');
	await system.click();
	await expect(root).toHaveCSS('color-scheme', 'dark');
	expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('system');
});

test('applies the saved color before hydration without writing storage', async ({page}) => {
	await page.addInitScript(() => {
		localStorage.setItem('theme', ' DARK ');
	});
	await page.route('**/*.js', (route) => route.abort());
	await page.goto('/');
	await expect(page.locator('html')).toHaveClass(/\bdark\b/);
	expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe(' DARK ');
});

test('works when storage is blocked', async ({page}) => {
	await page.addInitScript(() => {
		Object.defineProperty(window, 'localStorage', {
			get() {
				throw new Error('blocked');
			},
		});
	});
	await page.goto('/', {waitUntil: 'networkidle'});
	await page.getByRole('button', {name: 'Dark'}).click();
	await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
});

test('syncs other tabs and resets on clear without writing back', async ({page, context}) => {
	const other = await context.newPage();
	await Promise.all([page, other].map((tab) => tab.goto('/', {waitUntil: 'networkidle'})));
	await page.getByRole('button', {name: 'Dark'}).click();
	await expect(other.locator('html')).toHaveCSS('color-scheme', 'dark');
	await page.evaluate(() => localStorage.clear());
	await expect(other.locator('html')).toHaveCSS('color-scheme', 'light');
	expect(await other.evaluate(() => localStorage.getItem('theme'))).toBeNull();
});
