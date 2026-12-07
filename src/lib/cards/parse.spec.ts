import { describe, expect, it } from 'vitest';
import { loadCollection } from './collection.ts';
import { parseCard, renderMarkdown } from './parse.ts';

const now = new Date('2026-12-07T12:00:00Z');

const frontmatter = `---
title: Test Game
steam_id: 12345
tags: [puzzle, co-op]
updated: 2026-12-01
---
`;

const body = `
## In 60 seconds

You push blocks & pull levers. It is *short*.

- One
- Two

## Controls

| Action | Key |
| ------ | --- |
| Jump   | \`Space\` |

## Things people forget

- Press \`Tab\` for the [map](https://example.com/map).

## Coming back after a break

1. Check your inventory.
`;

const valid = frontmatter + body;

function problemsOf(source: string, slug = 'test-game'): string[] {
	const result = parseCard(slug, source, { now });
	return result.ok ? [] : result.problems;
}

describe('parseCard', () => {
	it('parses a valid card', () => {
		const result = parseCard('test-game', valid, { now });
		if (!result.ok) throw new Error(result.problems.join('\n'));
		const { card } = result;

		expect(card).toMatchObject({
			slug: 'test-game',
			title: 'Test Game',
			steamId: 12345,
			tags: ['puzzle', 'co-op'],
			updated: '2026-12-01',
			summary: 'You push blocks & pull levers. It is short.'
		});
		expect(card.sections.map((section) => section.id)).toEqual([
			'in-60-seconds',
			'controls',
			'things-people-forget',
			'coming-back'
		]);
	});

	it('renders keys as <kbd> and escapes text', () => {
		const result = parseCard('test-game', valid, { now });
		if (!result.ok) throw new Error(result.problems.join('\n'));
		const [intro, controls, forget] = result.card.sections;

		expect(intro.html).toContain('blocks &amp; pull');
		expect(controls.html).toContain('<kbd>Space</kbd>');
		expect(forget.html).toContain(
			'<a href="https://example.com/map" rel="noopener noreferrer">map</a>'
		);
	});

	it('accepts a card without steam_id, with Windows line endings', () => {
		const source = valid.replace('steam_id: 12345\n', '').replace(/\n/g, '\r\n');
		const result = parseCard('test-game', source, { now });
		expect(result.ok && result.card.steamId).toBeNull();
	});

	it('truncates a long summary at a word boundary', () => {
		const long = valid.replace('You push blocks', `${'word '.repeat(80)}You push blocks`);
		const result = parseCard('test-game', long, { now });
		if (!result.ok) throw new Error(result.problems.join('\n'));
		expect(result.card.summary.length).toBeLessThanOrEqual(201);
		expect(result.card.summary).toMatch(/word…$/);
	});

	it('requires frontmatter', () => {
		expect(problemsOf(body)).toEqual(['File must start with frontmatter between two "---" lines.']);
	});

	it('reports every frontmatter problem at once', () => {
		const source = `---
title: ""
steam_id: "367520"
tags: [Metroidvania, action, action]
updated: 2026-02-30
rating: 5
---
${body}`;
		expect(problemsOf(source)).toEqual([
			'Unknown frontmatter field "rating". Allowed fields: title, tags, updated, steam_id.',
			'"title" must be a non-empty string.',
			'"steam_id" must be the numeric Steam app id, e.g. 367520. Leave the field out for games that are not on Steam.',
			'Tag "Metroidvania" must be lowercase letters, digits and hyphens, e.g. "city-builder".',
			'"tags" contains duplicates.',
			'"updated" must be a real date written as YYYY-MM-DD, e.g. 2026-12-07.'
		]);
	});

	it('explains the YAML pitfalls of real game titles', () => {
		const titled = (title: string) => problemsOf(valid.replace('Test Game', title));

		expect(titled('"Doom: Eternal"')).toEqual([]);
		expect(titled('Doom: Eternal')[0]).toMatch(/^Frontmatter is not valid YAML.*put it in quotes/);
		expect(titled('2048')).toEqual([
			'"title" is read as a number. Put it in quotes, like title: "2048".'
		]);
		expect(titled('Game #1')[0]).toMatch(/^Frontmatter contains a "#" comment/);
		expect(problemsOf(valid.replace('[puzzle, co-op]', '[puzzle, 2048]'))).toEqual([
			'Tag 2048 is read as a number. Put it in quotes, like "2048".'
		]);
	});

	it('reports missing fields and broken YAML', () => {
		expect(problemsOf(`---\ntitle: Test Game\n---\n${body}`)).toEqual([
			'Missing frontmatter field "tags".',
			'Missing frontmatter field "updated".'
		]);
		expect(problemsOf(`---\ntitle: [unclosed\n---\n${body}`)[0]).toMatch(
			/^Frontmatter is not valid YAML/
		);
	});

	it('rejects a date in the future but allows today in any timezone', () => {
		expect(problemsOf(valid.replace('2026-12-01', '2026-12-08'))).toEqual([]);
		expect(problemsOf(valid.replace('2026-12-01', '2026-12-09'))).toEqual([
			'"updated" is in the future (2026-12-09).'
		]);
	});

	it('rejects a badly named file', () => {
		expect(problemsOf(valid, 'Test_Game')).toEqual([
			'File name must be lowercase letters, digits and hyphens, e.g. "hollow-knight.md".'
		]);
	});

	it('reports missing, unknown and empty sections', () => {
		const source = valid
			.replace('## Controls', '## Keys')
			.replace('- Press `Tab` for the [map](https://example.com/map).', '');
		expect(problemsOf(source)).toEqual([
			expect.stringMatching(/^Unknown section "## Keys"\./),
			'Missing section "## Controls".',
			'Section "## Things people forget" is empty.'
		]);
	});

	it('requires the sections in order', () => {
		const [intro, controls, ...rest] = body.split(/(?=^## )/m).slice(1);
		const source = frontmatter + [controls, intro, ...rest].join('');
		expect(problemsOf(source)).toEqual([expect.stringMatching(/^Sections must be in this order/)]);
	});

	it('rejects duplicate sections, top-level headings and text outside sections', () => {
		const source = `${frontmatter}\nSome intro.\n\n# Test Game\n${body}\n## Controls\n\nAgain.\n`;
		expect(problemsOf(source)).toEqual([
			expect.stringMatching(/^Do not use a top-level/),
			expect.stringMatching(/^All text must be inside a section/),
			'Section "## Controls" appears more than once.'
		]);
	});

	it('rejects raw HTML, images and non-web links', () => {
		const source = valid
			.replace('- One', '- Press <kbd>A</kbd> <script>alert(1)</script>')
			.replace('- Two', '- ![a screenshot](https://example.com/shot.png)')
			.replace('https://example.com/map', 'javascript:alert(1)');
		const problems = problemsOf(source);

		expect(problems).toContainEqual(expect.stringMatching(/^Raw HTML is not allowed/));
		expect(problems).toContain('Images are not allowed; cards are text only.');
		expect(problems).toContainEqual(
			expect.stringMatching(/^Links must be full https:\/\/ addresses/)
		);
	});

	it('rejects plain http, bare and scheme-less links, and HTML entities', () => {
		const withLine = (line: string) => problemsOf(valid.replace('- One', `- ${line}`));

		expect(withLine('See [the wiki](http://example.com).')[0]).toMatch(/^Links must be full https/);
		expect(withLine('See www.example.com now.')[0]).toMatch(/^Links must be full https/);
		expect(withLine('See [here](https:/admin).')[0]).toMatch(/^Links must be full https/);
		expect(withLine('Tom &amp; Jerry')).toEqual([
			'HTML entities are not allowed (found "&amp;"). Type the character itself.'
		]);
		expect(withLine('Tom & Jerry, `&amp;` in code')).toEqual([]);
	});
});

describe('renderMarkdown', () => {
	it('emits no markup from the source, even for Markdown that was never validated', () => {
		const html = renderMarkdown(
			[
				'a <kbd><img src=x onerror=alert(1) </kbd> b',
				'<div onclick="alert(1)">block</div>',
				'![alt](https://example.com/x.png) [js](javascript:alert(1)) [ok](https://example.com)'
			].join('\n\n')
		);

		expect(html).not.toMatch(/<(?!\/?(?:p|a)[ >])/);
		expect(html).toContain('&lt;img src=x onerror=alert(1)');
		expect(html).toContain('<a href="https://example.com" rel="noopener noreferrer">ok</a>');
		expect(html).not.toContain('javascript:');
	});
});

describe('loadCollection', () => {
	it('sorts cards by title and prefixes problems with the slug', () => {
		const other = valid.replace('Test Game', 'another game').replace('12345', '777');
		const { cards, problems } = loadCollection(
			{ 'test-game': valid, another: other, broken: 'nope' },
			{ now }
		);

		expect(cards.map((card) => card.slug)).toEqual(['another', 'test-game']);
		expect(problems).toEqual([
			{ slug: 'broken', message: 'File must start with frontmatter between two "---" lines.' }
		]);
	});

	it('treats titles that differ only by accents, case or spacing as the same game', () => {
		const card = (title: string) =>
			valid.replace('steam_id: 12345\n', '').replace('Test Game', title);
		const { problems } = loadCollection(
			{ a: card('Pokémon'), b: card('pokemon'), c: card('Hades II'), d: card('Hades  II') },
			{ now }
		);
		expect(problems.map((problem) => problem.slug)).toEqual(['b', 'd']);
	});

	it('rejects two cards for the same game', () => {
		const { problems } = loadCollection({ 'test-game': valid, 'test-game-2': valid }, { now });
		expect(problems).toEqual([
			{ slug: 'test-game-2', message: 'steam_id 12345 is already used by cards/test-game.md.' },
			{ slug: 'test-game-2', message: 'Title "Test Game" is already used by cards/test-game.md.' }
		]);
	});
});
