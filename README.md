# Press Continue

A quick refresher on how a game plays, for people returning to it after a break.

Each game has one short card with four fixed sections: what the game is in 60 seconds, the controls, the things people forget, and what to check first when you come back.

No accounts, no telemetry, no ads. The site is static files and loads nothing from third parties.

## Status

Phase 1, the static website with search and game cards, is what this repository contains today.

Phase 2 is planned: a desktop app for Linux and Windows that wraps the same frontend and adds local features such as finding your installed games.

## Adding or fixing a card

Cards are Markdown files in [`cards/`](cards/), one per game, and changes come in as pull requests. [CONTRIBUTING.md](CONTRIBUTING.md) describes the format.

## Development

You need Node.js 24 or newer.

```sh
npm install
npm run dev
```

| Command                  | What it does                                              |
| ------------------------ | --------------------------------------------------------- |
| `npm run dev`            | Start the site locally and reload as you edit             |
| `npm run validate:cards` | Check every card against the format                       |
| `npm test`               | Run the unit tests                                        |
| `npm run check`          | Type-check the code                                       |
| `npm run lint`           | Check formatting and lint rules (`npm run format` to fix) |
| `npm run build`          | Build the static site into `build/`                       |
| `npm run preview`        | Serve the built site locally                              |

CI runs all of the checks above on every pull request.

### How it fits together

- `cards/*.md` are the game cards.
- `src/lib/cards/` defines the card format and parses and validates cards. The site build and `scripts/validate-cards.ts` share this code, so a card that passes the check is a card the site can build.
- `src/lib/search.ts` builds the search index at build time and queries it in the browser. The index is served as `search-index.json` and fetched the first time someone searches.
- `src/lib/settings.svelte.ts` holds the visitor's theme and text size, saved in their browser's local storage. `static/theme.js` applies them before the first paint.
- `src/routes/` holds the two pages: the home page with search, and `games/[slug]/` for a card.

An invalid card fails the build, with the same messages the validator prints.

### Deploying

`npm run build` writes plain files to `build/`. Any static host can serve them. `404.html` is the page for unknown addresses.

If the site is served from a sub-path, such as `https://example.github.io/presscontinue/`, set it at build time:

```sh
BASE_PATH=/presscontinue npm run build
```

`repoUrl` in `src/lib/site.ts` is the address the "Improve this card" and source links point to. A fork should change it.

## Licence

The project uses two licences:

- **Code** (everything outside `cards/`): [GPL-3.0-or-later](LICENSE).
- **Game cards** (the text in `cards/`): [CC BY-SA 4.0](cards/LICENSE). You may reuse and adapt the cards if you credit "Press Continue contributors", link to this repository and share your version under the same licence.
