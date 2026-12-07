import { browser } from '$app/env';

export type Theme = 'system' | 'light' | 'dark';
export type TextSize = 'md' | 'lg' | 'xl';

interface Settings {
	theme: Theme;
	textSize: TextSize;
}

// Settings live in this browser's localStorage and nowhere else.
// Keep the keys and attribute names in step with static/theme.js, which applies them before paint.
const THEME_KEY = 'presscontinue:theme';
const TEXT_SIZE_KEY = 'presscontinue:text-size';
const DEFAULTS: Settings = { theme: 'system', textSize: 'md' };
// The page background in each theme (--bg in app.css), for the browser's own toolbar.
const TOOLBAR = { light: '#f3f4f6', dark: '#14171c' };

function read(): Settings {
	try {
		const theme = localStorage.getItem(THEME_KEY);
		const textSize = localStorage.getItem(TEXT_SIZE_KEY);
		return {
			theme: theme === 'light' || theme === 'dark' ? theme : DEFAULTS.theme,
			textSize: textSize === 'lg' || textSize === 'xl' ? textSize : DEFAULTS.textSize
		};
	} catch {
		return { ...DEFAULTS };
	}
}

export const settings: Settings = $state(browser ? read() : { ...DEFAULTS });

/** Put the current settings on the page and remember them. Call from an effect. */
export function applySettings(): void {
	const { theme, textSize } = settings;
	const root = document.documentElement;

	if (theme === 'system') delete root.dataset.theme;
	else root.dataset.theme = theme;
	if (textSize === 'md') delete root.dataset.text;
	else root.dataset.text = textSize;

	for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
		const system = meta.media.includes('dark') ? 'dark' : 'light';
		meta.content = TOOLBAR[theme === 'system' ? system : theme];
	}

	try {
		// A default is stored as nothing at all.
		if (theme === DEFAULTS.theme) localStorage.removeItem(THEME_KEY);
		else localStorage.setItem(THEME_KEY, theme);
		if (textSize === DEFAULTS.textSize) localStorage.removeItem(TEXT_SIZE_KEY);
		else localStorage.setItem(TEXT_SIZE_KEY, textSize);
	} catch {
		// Storage can be blocked; the choice then lasts until the page is closed.
	}
}

/** The header button: flip whatever is showing now, which pins the theme. */
export function toggleTheme(): void {
	const showing =
		settings.theme === 'system'
			? matchMedia('(prefers-color-scheme: dark)').matches
				? 'dark'
				: 'light'
			: settings.theme;
	settings.theme = showing === 'dark' ? 'light' : 'dark';
}
