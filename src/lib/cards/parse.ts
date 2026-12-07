import { Marked, type Token, type Tokens } from 'marked';
import { isNode, parseDocument, visit } from 'yaml';
import {
	MAX_SUMMARY_LENGTH,
	MAX_TAGS,
	MAX_TITLE_LENGTH,
	OPTIONAL_FRONTMATTER,
	REQUIRED_FRONTMATTER,
	SECTIONS,
	type Card,
	type CardSection
} from './format.ts';

export type ParseResult = { ok: true; card: Card } | { ok: false; problems: string[] };

export interface ParseOptions {
	/** Used to reject `updated` dates in the future. Defaults to the current time. */
	now?: Date;
}

const KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 24 * 60 * 60 * 1000;

const escapeHtml = (text: string) =>
	text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** A full https:// address; rules out relative links, other schemes and plain http. */
const isSecureUrl = (href: string) => /^https:\/\//i.test(href) && URL.canParse(href);

const HTML_ENTITY = /&(?:[a-z][a-z0-9]*|#\d+|#x[0-9a-f]+);/i;

/**
 * Cards are text only. Validation rejects raw HTML, images and links that are
 * not https; the renderer drops them as well, so nothing unsafe is emitted
 * even for Markdown that was never validated.
 */
const marked = new Marked({
	gfm: true,
	renderer: {
		html: () => '',
		// Text between raw tags such as <pre> reaches the renderer marked as already
		// escaped, which it is not. Everything else falls through to the default.
		text: (token) => ('escaped' in token && token.escaped ? escapeHtml(token.text) : false),
		image: ({ text }) => escapeHtml(text),
		// Inline code is how cards write keys and buttons.
		codespan: ({ text }) => `<kbd>${escapeHtml(text)}</kbd>`,
		link({ href, tokens }) {
			const label = this.parser.parseInline(tokens);
			if (!isSecureUrl(href)) return label;
			return `<a href="${escapeHtml(href)}" rel="noopener noreferrer">${label}</a>`;
		}
	}
});

interface Frontmatter {
	title: string;
	steamId: number | null;
	tags: string[];
	updated: string;
}

function splitFrontmatter(source: string): { yaml: string; body: string } | null {
	const match = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(source);
	if (!match) return null;
	return { yaml: match[1], body: source.slice(match[0].length) };
}

function readFrontmatter(yaml: string, now: Date, problems: string[]): Frontmatter | null {
	const document = parseDocument(yaml);
	if (document.errors.length > 0) {
		const reason = document.errors[0].message.split('\n')[0].replace(/:$/, '');
		problems.push(
			`Frontmatter is not valid YAML: ${reason}. If a value contains ":" or "#", put it in quotes, like title: "Doom: Eternal".`
		);
		return null;
	}

	// An unquoted " #" starts a YAML comment, so `title: Game #1` would silently become "Game".
	let hasComment = Boolean(document.comment || document.commentBefore);
	visit(document, (_key, node) => {
		if (isNode(node) && (node.comment || node.commentBefore)) hasComment = true;
	});
	if (hasComment) {
		problems.push(
			'Frontmatter contains a "#" comment, which cuts off the rest of the line. If the "#" is part of a value, put the value in quotes, like title: "Game #1".'
		);
	}

	const data: unknown = document.toJS();
	if (typeof data !== 'object' || data === null || Array.isArray(data)) {
		problems.push('Frontmatter must be a list of "key: value" lines.');
		return null;
	}
	const fields = data as Record<string, unknown>;
	const before = problems.length;

	const known: readonly string[] = [...REQUIRED_FRONTMATTER, ...OPTIONAL_FRONTMATTER];
	for (const key of Object.keys(fields)) {
		if (!known.includes(key)) {
			problems.push(`Unknown frontmatter field "${key}". Allowed fields: ${known.join(', ')}.`);
		}
	}
	for (const key of REQUIRED_FRONTMATTER) {
		if (!(key in fields)) problems.push(`Missing frontmatter field "${key}".`);
	}

	const { title, steam_id: steamId = null, tags, updated } = fields;

	if ('title' in fields) {
		if (typeof title === 'number') {
			problems.push(`"title" is read as a number. Put it in quotes, like title: "${title}".`);
		} else if (typeof title !== 'string' || title.trim() === '') {
			problems.push('"title" must be a non-empty string.');
		} else if (title.length > MAX_TITLE_LENGTH) {
			problems.push(`"title" must be at most ${MAX_TITLE_LENGTH} characters.`);
		}
	}

	if (steamId !== null && !(Number.isSafeInteger(steamId) && (steamId as number) > 0)) {
		problems.push(
			'"steam_id" must be the numeric Steam app id, e.g. 367520. Leave the field out for games that are not on Steam.'
		);
	}

	if ('tags' in fields) {
		if (!Array.isArray(tags) || tags.length === 0 || tags.length > MAX_TAGS) {
			problems.push(`"tags" must be a list of 1 to ${MAX_TAGS} tags, e.g. [metroidvania, action].`);
		} else {
			for (const tag of tags as unknown[]) {
				if (typeof tag === 'number') {
					problems.push(`Tag ${tag} is read as a number. Put it in quotes, like "${tag}".`);
				} else if (typeof tag !== 'string' || !KEBAB_CASE.test(tag)) {
					problems.push(
						`Tag ${JSON.stringify(tag)} must be lowercase letters, digits and hyphens, e.g. "city-builder".`
					);
				}
			}
			if (new Set(tags).size !== tags.length) problems.push('"tags" contains duplicates.');
		}
	}

	if ('updated' in fields) {
		const parsed = typeof updated === 'string' ? new Date(`${updated}T00:00:00Z`) : null;
		if (
			typeof updated !== 'string' ||
			!ISO_DATE.test(updated) ||
			!parsed ||
			Number.isNaN(parsed.getTime()) ||
			parsed.toISOString().slice(0, 10) !== updated
		) {
			problems.push('"updated" must be a real date written as YYYY-MM-DD, e.g. 2026-12-07.');
		} else if (updated > new Date(now.getTime() + DAY_MS).toISOString().slice(0, 10)) {
			// One day of slack so "today" is accepted in every timezone.
			problems.push(`"updated" is in the future (${updated}).`);
		}
	}

	if (problems.length > before) return null;
	return {
		title: collapse(title as string),
		steamId: steamId as number | null,
		tags: tags as string[],
		updated: updated as string
	};
}

const BLOCK_TYPES = new Set(['paragraph', 'heading', 'list_item', 'code', 'blockquote', 'br']);

/** The text a reader would see, without Markdown syntax. */
function plainText(tokens: Token[]): string {
	let out = '';
	for (const token of tokens) {
		if (token.type === 'html') continue;
		if (token.type === 'table') {
			const table = token as Tokens.Table;
			for (const cell of [...table.header, ...table.rows.flat()]) {
				out += `${plainText(cell.tokens)} `;
			}
		} else if (token.type === 'list') {
			out += plainText((token as Tokens.List).items);
		} else if (token.type === 'space') {
			out += ' ';
		} else {
			const { tokens: children, text } = token as { tokens?: Token[]; text?: string };
			out += children ? plainText(children) : (text ?? '');
			if (BLOCK_TYPES.has(token.type)) out += ' ';
		}
	}
	return out;
}

const collapse = (text: string) => text.replace(/\s+/g, ' ').trim();

function summarise(tokens: Token[]): string {
	const opening = tokens.find((token) => token.type === 'paragraph');
	const text = collapse(plainText(opening ? [opening] : tokens));
	if (text.length <= MAX_SUMMARY_LENGTH) return text;
	const cut = text.slice(0, MAX_SUMMARY_LENGTH);
	return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), MAX_SUMMARY_LENGTH / 2)).trimEnd()}…`;
}

function checkContent(tokens: Token[], problems: string[]): void {
	const found = new Set<string>();
	void marked.walkTokens(tokens, (token) => {
		if (token.type === 'html') {
			const html = collapse((token as Tokens.HTML).raw);
			found.add(
				`Raw HTML is not allowed (found "${html.slice(0, 40)}"). Write keys and buttons as inline code, like \`Tab\`.`
			);
		} else if (token.type === 'image') {
			found.add('Images are not allowed; cards are text only.');
		} else if (token.type === 'link' && !isSecureUrl((token as Tokens.Link).href)) {
			found.add(
				`Links must be full https:// addresses (found "${(token as Tokens.Link).href.slice(0, 60)}").`
			);
		} else if (token.type === 'text' && !(token as Tokens.Text).tokens) {
			const entity = HTML_ENTITY.exec((token as Tokens.Text).text);
			if (entity) {
				found.add(
					`HTML entities are not allowed (found "${entity[0]}"). Type the character itself.`
				);
			}
		}
	});
	problems.push(...found);
}

function readSections(
	body: string,
	problems: string[]
): { sections: CardSection[]; summary: string } | null {
	const before = problems.length;
	const tokens = marked.lexer(body);
	const chunks: { heading: string; tokens: Token[] }[] = [];
	let hasPreamble = false;

	for (const token of tokens) {
		if (token.type === 'heading' && (token as Tokens.Heading).depth === 2) {
			chunks.push({ heading: (token as Tokens.Heading).text.trim(), tokens: [] });
		} else if (token.type === 'heading' && (token as Tokens.Heading).depth === 1) {
			problems.push(
				'Do not use a top-level "# heading"; the title comes from the frontmatter and sections use "##".'
			);
		} else if (chunks.length === 0) {
			if (token.type !== 'space') hasPreamble = true;
		} else {
			chunks[chunks.length - 1].tokens.push(token);
		}
	}

	const expected: string[] = SECTIONS.map((section) => section.heading);
	const expectedList = expected.map((heading) => `"## ${heading}"`).join(', ');
	if (hasPreamble) {
		problems.push(`All text must be inside a section. The first section is "## ${expected[0]}".`);
	}

	const headings = chunks.map((chunk) => chunk.heading);
	for (const heading of new Set(headings)) {
		if (!expected.includes(heading)) {
			problems.push(`Unknown section "## ${heading}". The sections are exactly: ${expectedList}.`);
		} else if (headings.indexOf(heading) !== headings.lastIndexOf(heading)) {
			problems.push(`Section "## ${heading}" appears more than once.`);
		}
	}
	for (const heading of expected) {
		if (!headings.includes(heading)) problems.push(`Missing section "## ${heading}".`);
	}
	if (problems.length === before && headings.join('\n') !== expected.join('\n')) {
		problems.push(`Sections must be in this order: ${expectedList}.`);
	}
	for (const chunk of chunks) {
		if (expected.includes(chunk.heading) && collapse(plainText(chunk.tokens)) === '') {
			problems.push(`Section "## ${chunk.heading}" is empty.`);
		}
	}

	checkContent(tokens, problems);
	if (problems.length > before) return null;

	return {
		sections: SECTIONS.map(({ id, heading }, i) => ({
			id,
			heading,
			html: marked.parser(chunks[i].tokens)
		})),
		summary: summarise(chunks[0].tokens)
	};
}

/**
 * Render card Markdown to HTML without validating it. Raw HTML and images are
 * dropped and only https links are kept, so the result is safe to inject.
 */
export function renderMarkdown(markdown: string): string {
	return marked.parse(markdown, { async: false });
}

/**
 * Parse and validate one card. `slug` is the file name without `.md`.
 * Reports every problem it can find rather than stopping at the first.
 */
export function parseCard(slug: string, source: string, options: ParseOptions = {}): ParseResult {
	const problems: string[] = [];
	const text = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');

	if (!KEBAB_CASE.test(slug)) {
		problems.push(
			'File name must be lowercase letters, digits and hyphens, e.g. "hollow-knight.md".'
		);
	}

	const parts = splitFrontmatter(text);
	if (!parts) {
		problems.push('File must start with frontmatter between two "---" lines.');
		return { ok: false, problems };
	}

	const frontmatter = readFrontmatter(parts.yaml, options.now ?? new Date(), problems);
	const content = readSections(parts.body, problems);
	if (!frontmatter || !content || problems.length > 0) return { ok: false, problems };

	return { ok: true, card: { slug, ...frontmatter, ...content } };
}
