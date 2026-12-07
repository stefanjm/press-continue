// Checks every file in cards/ against the card format.
// Run with `npm run validate:cards`; CI runs it on every pull request.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadCollection } from '../src/lib/cards/collection.ts';

const dir = join(import.meta.dirname, '..', 'cards');
const sources: Record<string, string> = {};

for (const entry of readdirSync(dir, { withFileTypes: true })) {
	// Files the OS drops into folders; they are gitignored and never reach the repo.
	if (entry.name.startsWith('.') || entry.name === 'Thumbs.db') continue;
	// The licence for the card text sits next to the cards it covers.
	if (entry.name === 'LICENSE') continue;
	if (entry.isFile() && entry.name.endsWith('.md')) {
		sources[entry.name.slice(0, -'.md'.length)] = readFileSync(join(dir, entry.name), 'utf8');
	} else {
		// The site only picks up cards/*.md, so anything else would be silently ignored.
		console.error(`cards/${entry.name}: only .md card files belong in cards/.`);
		process.exitCode = 1;
	}
}

const { cards, problems } = loadCollection(sources);

for (const { slug, message } of problems) {
	const file = `cards/${slug}.md`;
	console.error(`${file}: ${message}`);
	// Shows the problem inline on the pull request.
	if (process.env.GITHUB_ACTIONS) console.log(`::error file=${file}::${message}`);
}

if (problems.length > 0) {
	const files = new Set(problems.map((problem) => problem.slug)).size;
	console.error(`\n${problems.length} problem(s) in ${files} card(s).`);
	process.exitCode = 1;
} else if (!process.exitCode) {
	console.log(`${cards.length} card(s) OK.`);
}
