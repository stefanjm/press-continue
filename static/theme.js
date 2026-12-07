// Applies the saved theme and text size before the first paint, so the page
// does not flash in the wrong theme. Loaded as a file because the site's
// content-security policy blocks inline scripts.
// Keep the storage keys and attribute names in step with src/lib/settings.svelte.ts.
(function () {
	try {
		var root = document.documentElement;
		var theme = localStorage.getItem('presscontinue:theme');
		var textSize = localStorage.getItem('presscontinue:text-size');
		if (theme === 'light' || theme === 'dark') root.dataset.theme = theme;
		if (textSize === 'lg' || textSize === 'xl') root.dataset.text = textSize;
	} catch {
		// Storage can be blocked; the defaults apply.
	}
})();
