# Writing a game card

A card helps someone who already played a game and has forgotten how. It is a refresher, not a guide or a review. If it takes more than a few minutes to read, it is too long.

To add a card, create one file in `cards/` and open a pull request. To fix a card, edit its file. You can do both from the GitHub website without installing anything; an automatic check tells you if the format is off.

## The file

Name the file after the game, in lowercase with hyphens: `cards/hollow-knight.md`. The name becomes the address of the page.

Copy this and fill it in:

```markdown
---
title: Hollow Knight
steam_id: 367520
tags: [metroidvania, platformer, action]
updated: 2026-12-07
---

## In 60 seconds

What kind of game this is and what you spend your time doing.

## Controls

| Action | Keyboard | Xbox controller |
| ------ | -------- | --------------- |
| Jump   | `Z`      | `A`             |

## Things people forget

- **The map does not update itself.** You have to sit at a bench.

## Coming back after a break

1. Open the inventory and look at which abilities you have.
```

### The lines at the top

| Field      | Required | What to write                                                                                                                           |
| ---------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `title`    | yes      | The game's name as it is normally written.                                                                                              |
| `steam_id` | no       | The number in the game's Steam store address: `store.steampowered.com/app/367520/`. Leave the line out for games that are not on Steam. |
| `tags`     | yes      | One to eight genre or style tags, lowercase with hyphens. Reuse tags from other cards where they fit.                                   |
| `updated`  | yes      | The date you last checked the card against the game, as `YYYY-MM-DD`.                                                                   |

No other fields are allowed.

If a value contains a colon or a `#`, or is only digits, put it in quotes: `title: "Doom: Eternal"`, `title: "2048"`.

### The four sections

Every card has exactly these four headings, spelled this way, in this order.

**In 60 seconds.** What the game is and what the core loop is. The first paragraph is also the summary shown in search results, so make it stand on its own.

**Controls.** The default controls, usually as a table. Say which input device each column is for. Only list bindings you have checked in the game.

**Things people forget.** The mechanics and habits that slip away after months off: the non-obvious rule, the menu nobody remembers, the mistake that costs an hour.

**Coming back after a break.** What to look at first in an existing save to work out where you were, in the order to do it.

## Rules

- **Write keys and buttons as inline code**: `` `Tab` ``, `` `RT` ``. They are shown as keycaps.
- **Text only.** No images, no HTML and no HTML entities such as `&amp;`; type the character itself. Links to other websites are fine and must be full `https://` addresses.
- **No story spoilers.** Mention a late-game mechanic only when a returning player needs it, and without saying how the story gets there.
- **Write it yourself.** Do not copy text from wikis, guides or store pages. By opening a pull request you agree to publish your card text under [CC BY-SA 4.0](cards/LICENSE), the licence all cards share.
- **Describe the game as it is on the `updated` date.** If a card is out of date after a patch, fixing it and changing the date is a welcome pull request.

## Checking your card locally

This step is optional; the same check runs on your pull request.

```sh
npm install
npm run validate:cards
npm run dev
```

`npm run validate:cards` lists every problem it finds with the file name. `npm run dev` shows the site on your machine so you can see how the card reads.
