// The written pages: the glossary's words and their links, the starters, the pictures drawn for the
// guide, and every link between the pages of the built site (so run "npm run build" first; CI does).
import { existsSync, readFileSync } from 'node:fs';
import { describe as group, expect, it } from 'vitest';
import { FLAG_LOOKS, PAGE_PARTS, buttonsArt, categoryArt, flagListArt, infoboxArt, linkListArt, linksArt, pageArt, rowArt, wikitextArt, wrap } from '../src/wiki/art';
import { teland } from '../src/wiki/examples';
import { FIELDS, GROUPS } from '../src/wiki/fields';
import { GLOSSARY, TERMS, creatorLink, pieces, plainWords } from '../src/wiki/glossary';
import { GUIDE_SECTIONS } from '../src/wiki/guide';
import { GROUP_ICONS, SECTION_ICONS } from '../src/wiki/icons';
import { infoboxWikitext } from '../src/wiki/infobox';
import { isEmpty } from '../src/wiki/model';
import { SECTIONS } from '../src/wiki/page';
import { KINDS, random } from '../src/wiki/random';
import { starters } from '../src/wiki/starters';

const source = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const PARAMS = new Set(FIELDS.map((f) => f.param));
/** What the creator answers to after "#": its sections, the page section, the dice, and "f-" plus a field. */
const inCreator = (hash: string) =>
  hash === 'random' || hash === 'page' || GROUPS.some((g) => g.id === hash) || (hash.startsWith('f-') && PARAMS.has(hash.slice(2)));

group('the glossary', () => {
  const ids = TERMS.map((term) => term.id);

  it('has four groups, and no word twice', () => {
    expect(GLOSSARY).toHaveLength(4);
    expect(TERMS.length).toBeGreaterThanOrEqual(30);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(TERMS.map((term) => term.term.toLowerCase())).size).toBe(TERMS.length);
    for (const id of ids) expect(id).toMatch(/^[a-z][a-z0-9-]*$/);
  });

  it('links only to words it has, and never a word to itself', () => {
    for (const term of TERMS) {
      const links = pieces(term.definition).flatMap((piece) => (piece.to ? [piece.to] : []));
      for (const to of [...links, ...(term.see ?? [])]) {
        expect(ids, `${term.id} links to ${to}`).toContain(to);
        expect(to, `${term.id} links to itself`).not.toBe(term.id);
      }
    }
  });

  it('is woven together: most words lead on to another', () => {
    const linked = TERMS.filter((term) => (term.see?.length ?? 0) > 0 || pieces(term.definition).some((piece) => piece.to));
    expect(linked.length / TERMS.length).toBeGreaterThan(0.6);
  });

  it('says where each word matters, and only in places that exist', () => {
    const sections: string[] = GUIDE_SECTIONS.map((section) => section.id);
    for (const term of TERMS) {
      expect(term.guide || term.creator, `${term.id} leads nowhere`).toBeTruthy();
      if (term.guide) expect(sections).toContain(term.guide);
      if (term.creator) {
        const link = creatorLink(term.creator);
        expect(link.startsWith('/#')).toBe(true);
        expect(inCreator(link.slice(2)), `${term.id}: ${link}`).toBe(true);
      }
    }
  });

  it('reads a definition in pieces, and as plain words', () => {
    expect(pieces('A [[template]] with [[parameter|named values]].')).toEqual([
      { text: 'A ' },
      { text: 'template', to: 'template' },
      { text: ' with ' },
      { text: 'named values', to: 'parameter' },
      { text: '.' },
    ]);
    expect(plainWords('A [[template]] with [[parameter|named values]].')).toBe('A template with named values.');
    for (const term of TERMS) {
      const words = plainWords(term.definition);
      expect(words).not.toMatch(/\[\[|\]\]|\|/);
      expect(words.length, term.id).toBeGreaterThan(40);
      expect(words.length, term.id).toBeLessThan(260);
    }
  });
});

group('the guide’s sections', () => {
  it('are the headings of the guide page, in order', () => {
    const headings = [...source('src/pages/guide.astro').matchAll(/<Heading id="([^"]+)"/g)].map((m) => m[1]);
    expect(headings).toEqual(GUIDE_SECTIONS.map((section) => section.id));
  });

  it('link only to words the glossary has', () => {
    const page = source('src/pages/guide.astro');
    const words = [...page.matchAll(/term\('([^']+)'\)/g)].map((m) => m[1]!);
    const parts = /const partLinks = \[([^\]]+)\]/.exec(page)![1]!.match(/[a-z-]+/g)!;
    expect(words.length).toBeGreaterThan(15);
    expect(parts).toHaveLength(PAGE_PARTS.length);
    for (const word of [...words, ...parts]) expect(TERMS.map((term) => term.id), word).toContain(word);
  });

  it('have an icon for each part of the form and each section of a page', () => {
    for (const g of GROUPS) expect(GROUP_ICONS[g.id], g.id).toBeTruthy();
    for (const section of SECTIONS) expect(SECTION_ICONS[section.title], section.title).toBeTruthy();
  });
});

group('the starters', () => {
  const all = starters();

  it('has one for each kind of state the dice know, each with its own flag', () => {
    expect(all.map((s) => s.name)).toEqual(KINDS.map((kind) => kind.type));
    expect(new Set(all.map((s) => s.id)).size).toBe(all.length);
    expect(new Set(all.map((s) => s.look)).size).toBe(all.length);
    for (const s of all) expect(FLAG_LOOKS).toContain(s.look);
  });

  it('fills in the government and leaves the name to you', () => {
    for (const s of all) {
      expect(isEmpty(s.country)).toBe(false);
      expect(s.country.common_name).toBe('');
      expect(s.country.conventional_long_name).toBe('');
      for (const param of ['government_type', 'leader_title1', 'leader_title2', 'legislature', 'established_event1'] as const) {
        expect(s.country[param], `${s.id}: ${param}`).not.toBe('');
      }
      for (const key of Object.keys(s.country)) expect(PARAMS.has(key), key).toBe(true);
      expect(s.note.length).toBeGreaterThan(20);
    }
  });

  it('makes wikitext that pairs up once it has a name', () => {
    for (const s of all) {
      const wikitext = infoboxWikitext({ ...s.country, common_name: 'Teland' });
      expect(wikitext.startsWith('{{Infobox country')).toBe(true);
      expect(wikitext.match(/\{\{/g)?.length).toBe(wikitext.match(/\}\}/g)?.length);
      expect(wikitext.match(/\[\[/g)?.length ?? 0).toBe(wikitext.match(/\]\]/g)?.length ?? 0);
    }
  });
});

group('the pictures for the guide', () => {
  const whole = (svg: string) => {
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true);
    expect(svg.endsWith('</svg>')).toBe(true);
    expect(svg).not.toMatch(/undefined|NaN|<script|\son\w+=/);
    for (const tag of ['text', 'g', 'tspan']) {
      expect(svg.match(new RegExp(`<${tag}[ >]`, 'g'))?.length ?? 0, tag).toBe(svg.match(new RegExp(`</${tag}>`, 'g'))?.length ?? 0);
    }
  };

  it('draws a country page with a number on each of its eight parts', () => {
    const svg = pageArt(teland);
    whole(svg);
    for (let n = 1; n <= PAGE_PARTS.length; n += 1) expect(svg).toContain(`>${n}</text>`);
    expect(svg).toContain('Teland');
    expect(svg).toContain('Etymology');
  });

  it('gives every stand-in flag its own drawing', () => {
    const drawn = FLAG_LOOKS.map((look) => infoboxArt(teland, 2, '', { look }));
    drawn.forEach(whole);
    expect(new Set(drawn).size).toBe(FLAG_LOOKS.length);
  });

  it('shows a red link where the flag is still to come', () => {
    const svg = infoboxArt(teland, 2, '', { redlink: true });
    whole(svg);
    expect(svg).toContain('Flag of Teland.png');
    expect(svg).not.toContain('<circle');
    expect(infoboxArt(teland, 2, '', { title: 'Kingdom of …' })).toContain('Kingdom of …');
  });

  it('colours the signs of wikitext and leaves the words alone', () => {
    const svg = wikitextArt('{{flag|Teland}}\n== History ==\n[[Selunna|the capital]]');
    whole(svg);
    expect(svg.match(/<tspan /g)?.length).toBeGreaterThanOrEqual(7);
    expect(svg.replace(/<[^>]+>/g, '')).toContain('{{flag|Teland}}');
    expect(svg.replace(/<[^>]+>/g, '')).toContain('[[Selunna|the capital]]');
  });

  it('breaks a long line at its spaces', () => {
    const lines = wrap("'''Teland''', officially known as the Republic of Teland, is a sovereign state", 32).split('\n');
    expect(lines.length).toBeGreaterThan(1);
    for (const line of lines) expect(line.length).toBeLessThanOrEqual(32);
    expect(lines.join(' ')).toBe("'''Teland''', officially known as the Republic of Teland, is a sovereign state");
    expect(wrap('short')).toBe('short');
  });

  it('draws a row, a list of flags, a category and the two ways to link', () => {
    const row = rowArt('Capital', 'Selunna & "more" <b>');
    whole(row);
    expect(row).toContain('Selunna &amp; &quot;more&quot; &lt;b&gt;');

    const list = flagListArt(
      [
        { name: 'Calderwyn', look: 'cross' },
        { name: 'Teland', look: 'bands' },
      ],
      'Teland',
    );
    whole(list);
    expect(list.indexOf('Calderwyn')).toBeLessThan(list.indexOf('Teland'));

    const category = categoryArt('Teland', ['Teland', 'Selunna', 'History of Teland'], 'bands');
    whole(category);
    expect(category).toContain('Category:Teland');
    expect(category).toContain('History of Teland');

    const buttons = buttonsArt(['Save changes', 'Show preview'], 'Show preview');
    whole(buttons);
    expect(buttons).toContain('Show preview');
    const linked = linkListArt('Pages that link to "Teland"', ['Selunna', 'History of Teland']);
    whole(linked);
    expect(linked).toContain('Pages that link to &quot;Teland&quot;');

    whole(linksArt(true));
    whole(linksArt(false));
    expect(linksArt(true)).not.toBe(linksArt(false));
  });

  it('never draws a name unescaped', () => {
    const country = { ...random(() => 0.5), common_name: 'A<b>&"c"', conventional_long_name: 'Republic of A<b>&"c"' };
    // The infobox reads the name as the wiki would, so its markup is gone before it is drawn.
    expect(infoboxArt(country, 3)).not.toMatch(/<b>|&"/);
    for (const svg of [pageArt(country), categoryArt(country.common_name, [country.common_name])]) {
      expect(svg).not.toContain('A<b>');
      expect(svg).toContain('A&lt;b&gt;&amp;&quot;c&quot;');
    }
  });
});

group('the links between the pages', () => {
  const PAGES = ['', 'guide/', 'glossary/', 'examples/'];
  const built = (page: string) => new URL(`../dist/${page}index.html`, import.meta.url);
  const html = Object.fromEntries(PAGES.map((page) => [page, existsSync(built(page)) ? readFileSync(built(page), 'utf8') : '']));
  const ids = Object.fromEntries(PAGES.map((page) => [page, new Set([...html[page]!.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!))]));
  const links = (page: string) =>
    [...html[page]!.matchAll(/<a\s[^>]*href="([^"]+)"/g)].map((m) => m[1]!.replaceAll('&amp;', '&')).filter((href) => href.startsWith('/') || href.startsWith('#'));

  it('finds the built site', () => {
    for (const page of PAGES) expect(html[page], `dist/${page}index.html: run "npm run build" first`).not.toBe('');
  });

  it('point at a section, a word or a field that is really there', () => {
    let checked = 0;
    for (const page of PAGES) {
      for (const href of links(page)) {
        const [path, hash = ''] = href.split('#') as [string, string?];
        if (!hash) continue;
        const target = path === '' ? page : path.replace(/^\//, '').replace(/\?.*$/, '');
        if (!(target in html)) continue;
        checked += 1;
        if (target === '') expect(inCreator(decodeURIComponent(hash)) || ids['']!.has(hash), `${page || '/'} links to ${href}`).toBe(true);
        else expect(ids[target]!.has(decodeURIComponent(hash)), `${page || '/'} links to ${href}`).toBe(true);
      }
    }
    expect(checked).toBeGreaterThan(80);
  });

  it('interlink: the guide, the glossary and the examples each lead to the other two and into the creator', () => {
    for (const page of ['guide/', 'glossary/', 'examples/']) {
      const main = html[page]!.slice(html[page]!.indexOf('<main'), html[page]!.indexOf('</main>'));
      const out = [...main.matchAll(/<a\s[^>]*href="([^"]+)"/g)].map((m) => m[1]!);
      for (const other of ['guide/', 'glossary/', 'examples/'].filter((p) => p !== page)) {
        if (page === 'glossary/' && other === 'examples/') continue;
        expect(out.some((href) => href.startsWith(`/${other}`)), `${page} to ${other}`).toBe(true);
      }
      expect(out.some((href) => /^\/(\?d=[^#]*)?#/.test(href)), `${page} into a part of the creator`).toBe(true);
    }
  });

  it('give every word of the glossary a picture and an icon', () => {
    const cards = html['glossary/']!.split('class="eu-term"').slice(1);
    expect(cards.length).toBe(TERMS.length);
    for (const card of cards) {
      expect(card).toMatch(/eu-term-art/);
      expect(card).toMatch(/eu-icon/);
    }
  });
});
