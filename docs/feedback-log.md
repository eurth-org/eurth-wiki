# Feedback log

What people asked of Wiki and what became of it, newest last.

| # | Asked for | Done |
| --- | --- | --- |
| 1 | Stijn, 2 December 2026: "Can you orchestrate each tool writing its own description?" | 0.1.0, on 2 December 2026: `about` in `eurth.config.mjs`, two paragraphs in Wiki's own voice for the About window that @eurth/style 1.15 puts on every page. No `keys`: Wiki has no keyboard shortcuts of its own. |
| 2 | Stijn, 23 December 2026: "This tool doesn't follow the style guide. There is no custom icon." | 0.2.0, on 23 December 2026: `src/assets/mark.svg`, a wiki page whose infobox carries the Eurth yurt, in the header of every page and as favicon, home-screen icon and sharing-image mark. |
| 3 | Stijn, 23 December 2026: "There are no section icons and numbers." | 0.2.0: the form is nine `Section` cards from @eurth/style, each with its number and an icon; the result, Save & share and Export are cards with icons too. |
| 4 | Stijn, 23 December 2026: "No horizontal nav menu like `gov.eurth.org`." | 0.2.0: `src/ui/SectionNav.svelte`, a bar of links to the sections pinned under the name line. It is Wiki's own: @eurth/style has no such part. |
| 5 | Stijn, 23 December 2026: "Make it clearer to understand that click 'X of X filled in' will open the menu." | 0.2.0: the count is now inside a button with the words "Show fields" or "Hide fields" and an arrow; the rarer fields open with "Show N more fields that few pages need". |
| 6 | Stijn, 23 December 2026: "The 'After the page' are too complex. Remove this completely." | 0.2.0: the card is gone from the creator, with every mention of it on the start page, in About and in the README. The Guide, which is the tutorial, still explains those steps. |
| 7 | Stijn, 23 December 2026: "Run all other checks we need to check." | 0.2.0: brought up to the handbook of @eurth/style 1.18.0 (suite layouts on every page, Random, Save & share, Export, pictures on the written pages); check, build, 148 tests, axe and the smoke test pass. The smoke test found the new bar widening a phone's screen, fixed before it shipped. |
