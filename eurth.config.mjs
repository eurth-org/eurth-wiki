// What this tool is called and where it lives. Read at build time only: astro.config.mjs, the
// frontmatter of .astro pages, tests and tools/. Never import this from a Svelte component or a
// <script>: it pulls in the list of every Eurth tool, and browser code must not carry that
// (HANDBOOK.md, Launch). Hand the component what it needs as props instead.
import { defineSite } from '@eurth/style/build';

export const site = defineSite({
  // The subdomain, and the tool's id in @eurth/style's tools.json.
  id: 'wiki',
  name: 'Wiki',
  url: 'https://wiki.eurth.org',
  // "<Name>: free online <thing> maker for worldbuilders"
  title: 'Wiki: free online wiki country page maker for worldbuilders',
  description: "A free online wiki country page maker for worldbuilders: fill in your nation's details and copy a ready-to-paste infobox and page skeleton for IIWiki. No account needed.",
  tagline: 'Your country, wiki-ready',
  // What Wiki does, for the About window on every page, and the creator's single keys (Governmint's own).
  about: [
    'Fill in what you know about your nation and Wiki writes the wikitext for IIWiki: the country infobox and a page skeleton with a prompt under every heading. A preview builds the infobox row by row as you type, the way the wiki will draw it.',
    "Start with the name, press Random, show an example, or load your nation's profile file and let it fill in what it knows. The form comes in numbered sections, with a bar that jumps between them and a search that finds any field by a few letters. A sandbox draft leaves out the navboxes and the category; the live page puts them back. Everything follows Eurth's country setup tutorial.",
  ],
  keys: [
    { keys: '/', does: 'Search the fields of the creator' },
    { keys: '[', does: 'The section before' },
    { keys: ']', does: 'The next section' },
  ],
  pages: [
    { href: '/', label: 'Creator' },
    { href: '/examples/', label: 'Examples' },
    { href: '/guide/', label: 'Guide' },
    { href: '/glossary/', label: 'Glossary' },
  ],
  repo: 'https://github.com/eurth-org/eurth-wiki',
  ogAlt: "Wiki, the wiki country page creator by Eurth, at wiki.eurth.org: Wiki's mark, a page with an infobox that carries the Eurth yurt, beside a country infobox.",
});
