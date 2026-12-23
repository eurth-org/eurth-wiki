# Wiki

Wiki turns a nation's details into a ready-to-paste country page and infobox for [IIWiki](https://iiwiki.com), the wiki Eurth's members use. It is one of the free worldbuilding tools by [Eurth](https://eurth.org), a worldbuilding and roleplay community since 2004, and lives at [wiki.eurth.org](https://wiki.eurth.org).

It follows Orioni's "Eurth country setup" tutorial, kept here as [docs/sandbox-7.wiki](docs/sandbox-7.wiki): the same infobox fields under the same headings and the same sections in the same order. What's planned and what each release added is in the [roadmap](roadmap.md). The shared rules are in the handbook, `node_modules/@eurth/style/HANDBOOK.md`; on anything the tools share, the handbook wins.

## Use

1. Start typing in section 1, press Random for an invented country, or load your nation's profile file (`<nation>.eurth.json`) under "Save & share". Names, flag, arms, government, numbers, currency and calendar come in from the profile; everything stays editable.
2. Work through the numbered sections you care about. The bar under the name jumps to any of them, its search finds a field by a few letters ("pop", "money", even "captial"), and each section opens with its "Show fields" button. On a keyboard, `/` goes to the search and `[` and `]` to the section before and after. The preview beside the form builds itself, row by row, as the wiki will draw it.
3. In section 9, choose "For my sandbox" (no footer navboxes, no category, so a draft stays out of the Eurth tracker) or "For the live page" (with them).
4. Copy the infobox, or the whole page with the tutorial's prompt under every heading, and paste it into the wiki's editor. "Export" shows the same text to read first or to keep as a file, and the country as Markdown for the forum.
5. Download the flag and the arms under the file names the infobox asks for, and upload them to the wiki.

The link holds everything you typed, so copying the link is saving. "Save profile" writes the nation's profile file for the other Eurth tools. Nothing is stored in the browser and nothing is sent anywhere: the tool never contacts the wiki.

## Development

Astro needs Node 22.23 or later (CI runs on Node 26).

```sh
npm install          # then commit package-lock.json
npm run dev          # the site while you work
npm run check        # types, in pages and components
npm run build        # the static site, into dist/
npm test             # the tool's own tests and the suite's checks (they read dist/)
npm run axe          # accessibility: every page, both themes
npm run smoke        # the built site in real Chrome: theme, nothing stored, offline
npm run preview      # the built site with its real headers (wrangler dev)
npm run images       # icons and the sharing image, after changing them
```

- `docs/sandbox-7.wiki`: the tutorial, as pasted. A test reads it and holds the field list and the sections to it, so change the tutorial and the list together.
- `src/wiki/fields.ts`: every infobox field: its parameter, group, label and help. The form, the wikitext, the preview and the link are all driven by it. Never rename a parameter: links read by it.
- `src/wiki/infobox.ts`: from a country to its infobox, as wikitext and as the rows the preview draws. `src/wiki/page.ts`: the page skeleton and the IIWiki conventions (images, links, sandbox or live). `src/wiki/setup.ts`: the tutorial's steps after the page, for the Guide.
- `src/wiki/profile.ts`: what a profile fills in and what Wiki writes back. Wiki owns the `identity` and `wiki` sections and leaves every other section as it found it.
- `src/wiki/model.ts`: the state, how a link is read back safely, and the number handling. `src/wiki/examples.ts` and `teland.ts`: the example countries. `src/wiki/random.ts`: the Random button's invented countries. `src/wiki/markdown.ts`: the country as Markdown.
- `src/wiki/art.ts`: the pictures Wiki draws itself, for the written pages and the sharing image: an infobox, lines of wikitext with their signs in colour, a whole country page with its parts numbered, and the small scenes the Guide explains. Diagrams of plain shapes only.
- `src/wiki/glossary.ts`: the glossary's words, with their links to each other, to the Guide and to the creator. `src/wiki/guide.ts`: the Guide's sections, which those links point to. `src/wiki/starters.ts`: the Examples page's kinds of state. `src/wiki/icons.ts`: the icon of each part of the form and each section of a page.
- `src/ui/Creator.svelte`: the tool itself, on the suite's layout. `src/ui/SectionNav.svelte`: the bar under the name line, after Governmint's, with the field search and a link to each of the form's sections in the section's own colour; Wiki's own until the suite has one. `src/wiki/search.ts`: the search behind it, which forgives a typo and knows everyday words. `src/wiki/icons.ts`: each section's icon and colour. `src/assets/mark.svg`: Wiki's mark.
- `src/pages/`: the creator, the examples, the guide, the glossary and the 404 page. `src/ui/pages/`: what moves on the written pages: the Guide's name box, its snippets and its checklist, the Glossary's search box and the copy buttons.
- Links into the creator: `/#<section>` (`names`, `symbols`, `geography`, `demographics`, `politics`, `history`, `statistics`, `footnotes`, `page`) opens that section, `/#f-<parameter>` puts the cursor in that field, and `/#random` invents a country. A tool's state is in `?d=`, so the part after `#` is free for this.
- `tests/wiki.test.ts`: the tool's own tests. `tests/pages.test.ts`: the written pages, and every link between the pages of the built site. `tests/shell.test.js`: the checks every Eurth tool runs.

## Deployment

The site runs as a Cloudflare Worker serving static assets on its custom domain (`wrangler.jsonc`). It has been live since its door opened on 23 December 2026: GitHub Actions deploys every push to `main` that passes, and a nightly run keeps `@eurth/style` and `@eurth/profile` up to date. Deploying uses the organisation secret `CLOUDFLARE_API_TOKEN`.

## Releasing

1. Move what's done out of "Next" in [roadmap.md](roadmap.md) and add a dated section for the release, newest first.
2. Set the version in `package.json` and run `npm install` so the lockfile follows.
3. `npm run check && npm run build && npm test && npm run axe && npm run smoke`. Commit and push: a green push to `main` goes live.

## Licence

Made by Orioni for Eurth. Apache 2.0, see [LICENSE](LICENSE).
