# Roadmap

Wiki turns a nation's details into a ready-to-paste country page and infobox for IIWiki, at wiki.eurth.org. It is door 14 of Eurth's 2026 advent calendar and opened on 23 December 2026 at 00:00 Europe/Brussels.

Three parts: what comes next, what each release added (newest first), and what's not planned. Points from reviews are in the [feedback log](docs/feedback-log.md).

## Where to pick up

**23 December 2026.** Wiki is live at wiki.eurth.org: its door opened on 23 December 2026 at 00:00 in Brussels. Three releases followed Stijn's reviews that day. 0.2.0 brought the creator up to the handbook of @eurth/style 1.18.0. 0.3.0 rebuilt the three written pages (Guide, Glossary, Examples), which he found to be walls of text with no links, no icons and no fun. 0.4.0 rebuilt the section bar after Governmint's, which he found rounded, colourless and misplaced, and gave it a search; 0.4.1 made its row follow the page, which 0.4.0 had broken. `npm run check`, `npm run build`, `npm test` (192 tests, the suite's "adopted" checks among them), `npm run axe` and `npm run smoke` all pass on @eurth/style 1.18.0 and @eurth/profile 1.1.1. Every green push to `main` deploys to the live site, and the nightly run keeps the packages up to date.

The paste test still stands: on 15 November 2026 Stijn pasted the whole page of all four examples into a sandbox on IIWiki and each rendered fine. Neither release changes the wikitext; the tests that hold it to Sandbox 7 are untouched. The six starters of 0.3.0 (Republic, Kingdom and so on) use only parameters that test covered, but the starters themselves have not been pasted.

On this machine Astro needs Homebrew's Node: put `/opt/homebrew/opt/node@26/bin` first on `PATH`. To look at the built site: `npx wrangler dev --port 8823`.

Waiting on others:

- **Stijn, two answers** (see "Open questions").
- **@eurth/style, a section bar.** Wiki's bar (`src/ui/SectionNav.svelte`: the field search and a link to each section of the form) is its own, because the suite has no part for one; Governmint has its own too. To stand straight under the name line, above the page's opening words, it takes two liberties with `MakerPage`: the creator's wrapper is `display: contents`, so the bar is an item of the page's own column and can come first, and the bar is pulled up over the page's top padding. A part in the suite would need neither. If the suite gets one, Wiki should use it and delete its own. Not yet asked for in eurth-org/eurth-style.
- **@eurth/style, written pages with more in them.** `GlossaryPage` and `GalleryPage` take a term or a tile as plain text, so they can't carry an icon, a link inside a definition, or a line that says where a word is used. Wiki's Glossary and Examples are therefore built from the suite's smaller parts (`Page`, `PageHead`, `NextStep`, the `eu-terms`, `eu-term` and `eu-gallery` classes). If the layouts learn those three things, Wiki should go back to them. Not yet asked for in eurth-org/eurth-style.
- **@eurth/profile, new fields for the `wiki` section.** Wiki keeps five everyday details there that the schema doesn't describe yet: `callingCode`, `timeZone`, `utcOffset`, `internetDomain` and `dateFormat`, each a text of at most 80 characters. The profile keeps unknown keys, so this works today. Asked for on 16 November 2026 in [eurth-org/eurth-profile#3](https://github.com/eurth-org/eurth-profile/issues/3): a minor release there, and nothing in Wiki has to change when it lands.

## Open questions

1. **The nation's own navbox.** The brief says the live page adds it; Sandbox 7 has none. For now it is a text box on the live page, empty by default, so no page gets a red link. Is there a naming rule (such as "Teland topics") that would let Wiki fill it in?
2. **"Under construction".** Sandbox 7 puts the notice on every new page, so both outputs carry it. Should the live page drop it?

## Next

- **Examples with their pictures:** an example opened from the Examples page comes without its flag and arms, because a link holds text only. Offer the example profiles as files to load.
- **Languages as links:** official languages go out as plain text. Sandbox 7 doesn't say whether to link them.
- **More than two leaders and events:** the form has two of each, as Sandbox 7 does; the template takes more.

## 23 December 2026: 0.4.1

What 0.4.0 left out of Governmint's bar, after Stijn pointed at it ([feedback log](docs/feedback-log.md), row 15): "Governmint also scrolls through the navigation when you move down the page."

- **Fixed, the row follows the page:** as you move down the form, the row of links slides sideways to keep the section you are in in view, as Governmint's does. In 0.4.0 it stood still: Governmint's code places a link by its `offsetLeft`, and Wiki's list items had been made their own offset parents, so the sum always came to nothing. The link is now measured on the screen, and a test names the mistake.
- **One link is always marked:** the first section is the current one from the top of the page, as on Governmint, where 0.4.0 marked none until the form had scrolled up. The line that decides is Governmint's too, a little under the bar.
- **Governmint's keys:** `/` goes to the search, `[` and `]` to the section before and after. They stay quiet while you type and when About has single keys switched off, and About lists them.
- **Not taken over, on purpose:** Governmint's progress line along the bottom of its bar. The handbook gives every other tool the suite's line, under the name line, and says a tool doesn't draw its own; Wiki's therefore runs along the top of the bar.

## 23 December 2026: 0.4.0

The section bar, rebuilt after Governmint's, after Stijn's third review of the day ([feedback log](docs/feedback-log.md), rows 9 to 14): "The styling is completely different from `gov.eurth.org`; fix this!!"

- **The bar where Governmint has it:** a band across the whole page, straight under the name line and above the page's opening words, in the name line's own colour with a hairline under it. It used to start below the intro, inside the column. Past the end of the tool it leaves with it, so it never hangs over "How it works" and the questions.
- **Flat links:** the links are plain text in regular weight with no frame and no rounding. The section you are in is bold, with a straight line under it in the section's colour. The rounded underline (a shadow inside a rounded button) is gone, and a test keeps it gone.
- **Only Governmint's hover:** a link under the pointer gets a flat ground and its icon a small nudge, as on gov.eurth.org. The lift and the frame of the suite's buttons are gone from the bar.
- **A colour for every section:** each section's icon is drawn in one of Eurth's forum category colours (names teal, symbols sky, geography green, demographics amber, politics red, history vermilion, statistics lime, footnotes grey, the page cerulean), in the bar and on the section's heading in the form. One list, `GROUP_SWATCHES` in `src/wiki/icons.ts`.
- **Search the fields:** a search box at the start of the bar, as on Governmint. It marks every field that matches, says "1 of 4", opens the section (and the rarer fields) that holds the match and brings it to the middle of the screen; Enter steps to the next, Shift+Enter to the one before, Escape clears. Each section's link shows how many matches it holds.
- **The search is forgiving** (`src/wiki/search.ts`): the start of a word is enough ("pop"), so is a parameter name ("cctld"), a near miss ("captial", "goverment"), an abbreviation ("govt") or the everyday word for what the form calls something else ("money" for currency, "king" for the leaders, "phone" for the calling code). A word that is spelt right never brings its near misses along. The name of a section finds everything in it.
- **On a phone** the search takes a row of its own and the sections the row under it, as on Governmint.
- **Tests:** 20 more, for the search (every field can be found by its label and by its parameter, every everyday word leads somewhere), the colours, and the bar staying flat.

## 23 December 2026: 0.3.0

The three written pages, rebuilt after Stijn's second review of the day ([feedback log](docs/feedback-log.md), row 8): "Just walls and walls of text. No interlinks. No icons. Wiki editing is boring, this tool should make it more fun; it doesn't."

- **The Guide is yours:** a box at the top takes your country's name (or invents one), and every snippet below rewrites itself for it, each with a Copy button. Nothing is stored; the name lives as long as the page is open.
- **The Guide in pictures:** five numbered steps with icons and a strip that jumps between them; a drawing of a whole country page with its eight parts numbered; the infobox as eight cards that each open their section of the creator; the seven sections of a page as cards with three questions each; the red link before the flag is uploaded and the flag after; what you type beside what the reader sees for the flag shortcut, the category and the lists; good and bad examples of the two house rules.
- **A checklist:** the five steps as boxes to tick, each with a link back to its step, and a word of welcome at the fifth.
- **The Glossary is woven:** 31 words where 19 stood, in four groups (the parts of a page, the signs of wikitext, where the work happens, the facts in the box), each with an icon and a picture. Definitions link to each other the way a wiki does, and every word says where it matters: the step of the Guide that uses it, and the field or section of the creator that asks for it. A search box narrows the list as you type.
- **Examples you can use at once:** each of the four countries shows its facts with icons, lets you peek at its wikitext, and has "Copy infobox" and "Copy whole page" beside "Open in the creator".
- **Start from a kind of state:** six starters (Republic, Kingdom, Federation, Principality, Commonwealth, Grand Duchy) with the government, the offices and the parliament filled in, each under a flag of its own, and the cursor waiting in the name. A seventh tile rolls the dice.
- **Links into the creator:** `/#politics` opens a section, `/#f-capital` puts the cursor in a field (opening "more fields" if it hides there), and `/#random` invents a country. The Guide, the Glossary and the Examples all use them.
- **Tests for the links:** every link between the pages of the built site is held to a section, a word or a field that exists, and every word of the glossary to a picture, an icon and somewhere to go.

## 23 December 2026: 0.2.0

Up to the handbook of @eurth/style 1.18.0, after Stijn's review on the day the door opened ([feedback log](docs/feedback-log.md), rows 2 to 7).

- **A mark of its own:** a wiki page with an infobox whose picture is the Eurth yurt (`src/assets/mark.svg`). It stands in front of the name on every page and is the favicon, the home-screen icon and the mark on the sharing image.
- **Numbered sections with icons:** the form's eight groups are eight cards, each under a heading with its number and an icon, and a ninth, "The page", holds what used to sit under the wikitext: sandbox or live page, the nation's own navbox, and whether to keep the empty fields.
- **A section bar:** a row of links to the nine sections, pinned under the name line as on Governmint. It marks the section you are in, scrolls sideways on a phone, and opens a section before it jumps to it.
- **A button that says what it does:** each section opens and closes with a button that reads "3 of 9 filled in, Show fields" (or "Hide fields") with an arrow, where a bare count stood before. The rarer fields have one too: "Show 8 more fields that few pages need". "Open every section" in the toolbar opens them all at once.
- **Removed, "After the page":** the card with the rest of the setup (flag category, flag shortcut, country category, lists) is gone from the creator; Stijn found it too complex there. The Guide still walks through those steps, as the tutorial does.
- **Random:** a toolbar button that invents a country (name, capital, government, leaders, dates, numbers, currency) and asks first when there is work to lose. Start again warns the same way.
- **The preview stays in view:** it is pinned beside the form, a long infobox scrolls inside its own frame, and the row of the field you are typing in is brought into view and marked.
- **Save & share and Export:** the two cards every Eurth tool ends with. Save & share has the link, the share dialog, Copy description, Copy Markdown and the profile's Load and Save. Export shows the result as text to read, copy or download: Markdown for the forum first, then the infobox and the whole page as wikitext, and the flag and arms under their wiki names.
- **Written pages on the suite's layouts**, each with pictures drawn by Wiki's own code: the Guide has "On this page" and figures (the wikitext beside the infobox it draws, a three-field infobox beside a full one), the Glossary is cards with small pictures of the wikitext each term means, and the Examples are tiles showing each country's infobox with the flag from its profile.
- **Fixed on the way:** the nightly workflow now matches the starter's (it opens an issue when new packages fail the checks), and the launch workflow is deleted, as the handbook asks once a tool is live.

## 15 November 2026: 0.1.0

The first build, and the one the door opened on, on 23 December 2026.

- **The creator:** a form with every field of Sandbox 7's infobox, 109 of them, under its eight headings (names, symbols, geography, demographics, politics, history, statistics, footnotes), with help text drawn from the tutorial's comments. The rarer fields sit under "More fields".
- **The infobox as wikitext:** one parameter a line under the tutorial's headings, with what the tutorial fills in from the page's name filled in from the form (image file names, their texts for screen readers, the map's width), mottoes and anthems in inverted commas, the native name in italics, "capital" for a largest city that is the capital, and the density and GDP per head worked out. Optionally with every empty line kept, to fill in on the wiki later.
- **A live preview** that looks like a wiki infobox, light in either theme, and builds itself row by row as fields fill in: the signature touch.
- **The page skeleton:** the tutorial's page, with its notice, opening sentence, three paragraphs to write, seven sections with their prompts, the gallery, the two leader portraits (captioned from the form) and the references.
- **Two outputs:** "for my sandbox" without the footer navboxes and the category, "for the live page" with them.
- **The rest of the setup:** the flag's category line, the country-flag shortcut, the country category and the lists, each with its wikitext and the nation's name filled in. (Taken out of the creator in 0.2.0; the Guide keeps the steps.)
- **Fill from a profile:** identity, flag, arms, government, seats, stats, bank, calendar, dynasty, cities and anthem all map onto fields; Wiki writes `identity` and `wiki` and leaves every other section untouched.
- **Exports:** Copy wikitext, Copy page skeleton, the flag and arms from the profile under their wiki names (SVG, or PNG if the file name says so), Copy description, Copy link and the share dialog.
- **IIWiki conventions:** images only as `|250px|thumb|` on the left or right; a page linked once per section.
- **Safe wikitext:** whatever is typed or arrives in a link stays inside its own parameter: loose pipes, unpaired braces and brackets, and unclosed comments and tags are disarmed.
- **Pages:** Creator, Examples (four invented nations), Guide (the tutorial, rewritten for the web) and Glossary, on the shared shell from @eurth/style.
- **Easter egg:** a population of zero adds the infobox line "Status: very quiet."
- **About, in Wiki's own words** (added 2 December 2026, on @eurth/style 1.15): the About window on every page says what Wiki does in two paragraphs of its own, `about` in `eurth.config.mjs`, where the search description stood in before. Wiki listens for no keys of its own, so it lists no shortcuts.
- **Checked on IIWiki:** the whole page, sandbox output, of all four examples, pasted into a sandbox on 15 November 2026: each renders fine. That covers 43 infobox parameters, numbers written with commas ("512,000"), flag and arms named as `.png` and as `.svg`, and a nearly empty infobox (Hesperwick). Teland's live-page output, tried with "Show preview": fine as well, so the footer keeps Sandbox 7's `{{Template:Eurth topics}}` and not the brief's `{{Eurth}}`.

## Not planned

- **Fetching from or posting to IIWiki.** It blocks automated requests, and the tools make no third-party requests of any kind. Wiki hands over wikitext to paste and images to upload by hand.
- **Browser storage, accounts or a server.** As everywhere in the suite: a page lives in its link and in the profile file.
- **Drawing templates in the preview.** The preview shows the infobox's rows in plain words. It doesn't run wiki templates typed into a field (`{{flag|…}}`, `{{convert|…}}`); the wiki does that.
- **Writing the article.** The skeleton asks the questions; the answers are the nation's author's.
