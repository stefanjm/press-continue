// The whole site is static: every page is rendered to HTML at build time.
export const prerender = true;

// `games/hades/index.html` rather than `games/hades.html`, which every static host serves as-is.
export const trailingSlash = 'always';
