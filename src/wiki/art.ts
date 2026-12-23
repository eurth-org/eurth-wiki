/**
 * The pictures Wiki draws itself, at build time: an infobox as the wiki draws it, lines of
 * wikitext as its editor shows them, a whole country page with its parts numbered, and the
 * small scenes the guide explains (a list with miniature flags, a category page, a paragraph
 * with too many links). A picture can't use the stylesheet's custom properties, so the colours
 * are read from the same tokens, as plain values. Every one is a diagram of plain shapes.
 */
import { resolveColors } from '@eurth/style';
import tokens from '@eurth/style/tokens.json';
import { preview } from './infobox';
import type { Country } from './model';

const xml = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The rows that say most in least space, in the infobox's order. */
const SHOWN = ['capital', 'demonym', 'government_type', 'legislature', 'area_km2', 'population_estimate', 'currency'];

/** A stand-in flag, for a country that has none of its own yet: plain shapes, one look per kind of state. */
export type FlagLook = 'bands' | 'pale' | 'cross' | 'canton' | 'quarters' | 'disc' | 'chevron';
export const FLAG_LOOKS: FlagLook[] = ['bands', 'pale', 'cross', 'canton', 'quarters', 'disc', 'chevron'];

type Colors = Record<string, string>;
const light = (): Colors => resolveColors(tokens, 'light') as Colors;
const sansFace = (): string => xml(tokens.type.families.sans);
const monoFace = (): string => xml(tokens.type.families.mono);

/** A flag of plain shapes, `w` wide and two thirds as high, with its frame. */
function standIn(look: FlagLook, c: Colors, w = 180): string {
  const h = (w * 2) / 3;
  const u = w / 180;
  const blue = c['eurth-blue-deep'];
  const shapes: Record<FlagLook, string> = {
    bands: `<rect width="${w}" height="${h}" fill="${c.paper}"/><rect width="${w}" height="${h / 3}" fill="${blue}"/><rect y="${(h * 2) / 3}" width="${w}" height="${h / 3}" fill="${blue}"/><circle cx="${w / 2}" cy="${h / 2}" r="${13 * u}" fill="${c['cat-amber']}"/>`,
    pale: `<rect width="${w}" height="${h}" fill="${c.paper}"/><rect width="${w / 3}" height="${h}" fill="${c['cat-green']}"/><rect x="${(w * 2) / 3}" width="${w / 3}" height="${h}" fill="${c['cat-green']}"/><rect x="${w / 2 - 9 * u}" y="${h / 2 - 9 * u}" width="${18 * u}" height="${18 * u}" fill="${c['cat-red']}" transform="rotate(45 ${w / 2} ${h / 2})"/>`,
    cross: `<rect width="${w}" height="${h}" fill="${c['cat-red']}"/><rect x="${52 * u}" width="${22 * u}" height="${h}" fill="${c.paper}"/><rect y="${h / 2 - 11 * u}" width="${w}" height="${22 * u}" fill="${c.paper}"/>`,
    canton: `<rect width="${w}" height="${h}" fill="${c.paper}"/>${[1, 3, 5].map((i) => `<rect y="${(h * i) / 6}" width="${w}" height="${h / 6}" fill="${c['cat-teal']}"/>`).join('')}<rect width="${w * 0.42}" height="${h / 2}" fill="${c.night}"/><circle cx="${w * 0.21}" cy="${h / 4}" r="${12 * u}" fill="${c['cat-amber']}"/>`,
    quarters: `<rect width="${w}" height="${h}" fill="${c['cat-amber']}"/><rect width="${w / 2}" height="${h / 2}" fill="${c.night}"/><rect x="${w / 2}" y="${h / 2}" width="${w / 2}" height="${h / 2}" fill="${c.night}"/>`,
    disc: `<rect width="${w}" height="${h}" fill="${c['cat-vermilion']}"/><circle cx="${w / 2}" cy="${h / 2}" r="${30 * u}" fill="${c.paper}"/><circle cx="${w / 2}" cy="${h / 2}" r="${16 * u}" fill="${c.night}"/>`,
    chevron: `<rect width="${w}" height="${h}" fill="${c.paper}"/><rect y="${h / 2}" width="${w}" height="${h / 2}" fill="${blue}"/><path d="M0 0L${70 * u} ${h / 2}L0 ${h}z" fill="${c['cat-red']}"/>`,
  };
  return `${shapes[look]}<rect width="${w}" height="${h}" fill="none" stroke="${c['line-strong']}"/>`;
}

export interface InfoboxLook {
  /** The stand-in flag to draw when the country has none of its own. */
  look?: FlagLook;
  /** Other words for the top of the box than the country's own name. */
  title?: string;
  /** Draw the flag as the wiki does before it is uploaded: a red link with its file name. */
  redlink?: boolean;
}

/**
 * `flag` is the address of the nation's own flag (svgDataUrl() of the one in its profile); it is
 * only ever drawn as an image inside this picture. Without one, a stand-in flag is drawn.
 */
export function infoboxArt(country: Country, rows = 7, flag = '', { look = 'bands', title, redlink = false }: InfoboxLook = {}): string {
  const c = light();
  const box = preview(country);
  const list = box.rows.filter((row) => SHOWN.includes(row.param)).slice(0, rows);
  const height = 250 + list.length * 40;
  const top = title ?? box.title;
  const lines = list
    .map((row, i) => {
      const y = 232 + i * 40;
      const shown = row.shown.length > 24 ? `${row.shown.slice(0, 23)}…` : row.shown;
      return `<text x="24" y="${y}" font-size="19" font-weight="700" fill="${c.ink}">${xml(row.label.split(' (')[0]!.replace('Capital and largest city', 'Capital'))}</text><text x="164" y="${y}" font-size="19" fill="${c.ink}">${xml(shown)}</text>`;
    })
    .join('\n');
  const picture = redlink
    ? `<rect x="118" y="64" width="180" height="120" fill="${c.paper}" stroke="${c['cat-silver']}" stroke-dasharray="6 5"/><text x="208" y="130" text-anchor="middle" font-size="17" fill="${c['danger-text']}" text-decoration="underline">${xml(box.flagFile || 'Flag.png')}</text>`
    : /^data:image\/svg\+xml[;,]/.test(flag)
      ? `<image x="118" y="64" width="180" height="120" preserveAspectRatio="xMidYMid meet" href="${xml(flag)}"/>`
      : `<g transform="translate(118 64)">${standIn(look, c)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 416 ${height}" width="416" height="${height}" font-family="${sansFace()}" role="img" aria-label="An infobox for ${xml(top)}">
<rect x="1" y="1" width="414" height="${height - 2}" rx="2" fill="${c['surface-raised']}" stroke="${c['line-strong']}" stroke-width="2"/>
<text x="208" y="44" text-anchor="middle" font-size="24" font-weight="700" fill="${c.ink}">${xml(top)}</text>
${picture}
${lines}
</svg>`;
}

/** The signs of wikitext, which the pictures set in the brand's blue so the eye finds them. */
const SIGNS = /(\{\{\{?|\}\}\}?|\[\[|\]\]|\||={2,}|=|<\/?[a-z]+>)/;

/**
 * A few lines of wikitext as a small picture, for the guide and the glossary: set in the
 * monospaced face on a light card, the way a wiki's editor shows them, with the signs (curly
 * and square brackets, pipes, equals signs, tags) in blue. Long lines are cut.
 */
export function wikitextArt(wikitext: string, columns = 34): string {
  const c = light();
  const lines = wikitext.split('\n').map((text) => (text.length > columns ? `${text.slice(0, columns - 1)}…` : text));
  const width = Math.round(columns * 10.9) + 48;
  const height = lines.length * 30 + 34;
  const text = lines
    .map((line, i) => {
      const parts = line
        .split(SIGNS)
        .filter((part) => part !== '')
        .map((part) => (SIGNS.test(part) && part.replace(SIGNS, '') === '' ? `<tspan fill="${c['eurth-blue-deep']}" font-weight="700">${xml(part)}</tspan>` : xml(part)))
        .join('');
      return `<text x="24" y="${40 + i * 30}" xml:space="preserve">${parts}</text>`;
    })
    .join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" font-family="${monoFace()}" font-size="18" fill="${c.ink}" role="img" aria-label="Wikitext: ${xml(lines.join(' '))}">
<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="6" fill="${c['surface-raised']}" stroke="${c['line-strong']}" stroke-width="2"/>
${text}
</svg>`;
}

/** Break a long line at its spaces, so a picture of wikitext never cuts a word in two. */
export function wrap(text: string, columns = 34): string {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (line && `${line} ${word}`.length > columns) {
      lines.push(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  return [...lines, line].join('\n');
}

/** One row of an infobox, on its own: a label and what stands beside it. For the glossary's facts. */
export function rowArt(label: string, value: string): string {
  const c = light();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 416 72" width="416" height="72" font-family="${sansFace()}" role="img" aria-label="An infobox row: ${xml(label)}, ${xml(value)}">
<rect x="1" y="1" width="414" height="70" rx="2" fill="${c['surface-raised']}" stroke="${c['line-strong']}" stroke-width="2"/>
<text x="24" y="43" font-size="19" font-weight="700" fill="${c.ink}">${xml(label)}</text><text x="190" y="43" font-size="19" fill="${c.ink}">${xml(value.length > 20 ? `${value.slice(0, 19)}…` : value)}</text>
</svg>`;
}

/** The parts of a country page, in the order the page has them. The guide's legend uses the same list. */
export const PAGE_PARTS = ['Infobox', 'Notice', 'Opening', 'Sections', 'Gallery', 'References', 'Navboxes', 'Category'] as const;

/**
 * A whole country page, as the wiki draws the skeleton: the infobox on the right, the notice,
 * the opening, the sections with their gallery, the references, and the navboxes and the
 * category at the foot. Each part carries a number, which the guide explains beside it.
 */
export function pageArt(country: Country, look: FlagLook = 'bands'): string {
  const c = light();
  const box = preview(country);
  const name = country.common_name?.trim() || box.title || 'Country';
  const grey = c['cat-silver'];
  const bar = (x: number, y: number, w: number, fill = grey) => `<rect x="${x}" y="${y}" width="${w}" height="9" rx="4" fill="${fill}"/>`;
  const dot = (n: number, x: number, y: number) =>
    `<circle cx="${x}" cy="${y}" r="15" fill="${c['eurth-blue-deep']}" stroke="${c.paper}" stroke-width="3"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" font-weight="700" fill="${c.paper}">${n}</text>`;
  const text = (y: number, widths: number[], x = 28) => widths.map((w, i) => bar(x, y + i * 18, w)).join('');
  const heading = (y: number, words: string) => `<text x="28" y="${y}" font-size="19" font-weight="700" fill="${c.ink}">${xml(words)}</text><rect x="28" y="${y + 8}" width="584" height="1.5" fill="${grey}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 880" width="640" height="880" font-family="${sansFace()}" role="img" aria-label="A country page with its parts numbered">
<rect x="1" y="1" width="638" height="878" rx="6" fill="${c.paper}" stroke="${c['line-strong']}" stroke-width="2"/>
<text x="28" y="50" font-size="30" font-weight="700" fill="${c.ink}">${xml(name)}</text>
<rect x="28" y="62" width="584" height="1.5" fill="${grey}"/>

<g transform="translate(408 80)">
<rect width="204" height="300" rx="2" fill="${c['surface-raised']}" stroke="${c['line-strong']}" stroke-width="1.5"/>
<text x="102" y="26" text-anchor="middle" font-size="14" font-weight="700" fill="${c.ink}">${xml(box.title.length > 24 ? name : box.title)}</text>
<g transform="translate(42 38)">${standIn(look, c, 120)}</g>
${[0, 1, 2, 3, 4, 5, 6].map((i) => `${bar(14, 140 + i * 22, 62, c['ink-muted'])}${bar(92, 140 + i * 22, [84, 60, 96, 72, 50, 90, 66][i]!)}`).join('')}
</g>

<rect x="28" y="82" width="356" height="46" rx="4" fill="${c['surface-raised']}" stroke="${c['cat-amber']}" stroke-width="2"/>
<path d="M52 94l11 20H41z" fill="${c['cat-amber']}"/>
${bar(76, 94, 210, c['ink-muted'])}${bar(76, 110, 150)}

<rect x="28" y="150" width="62" height="9" rx="4" fill="${c.ink}"/>${bar(98, 150, 286)}${text(168, [356, 340, 356, 210])}
${text(254, [356, 330, 280])}
${text(322, [356, 300])}

${heading(420, 'Etymology')}${text(442, [584, 560, 420])}
${heading(526, 'Geography')}${text(548, [584, 500])}
${[0, 1, 2, 3, 4].map((i) => `<rect x="${28 + i * 118}" y="590" width="108" height="72" rx="3" fill="${c.hover}" stroke="${grey}"/><path d="M${40 + i * 118} 650l24-30 18 20 12-12 26 22z" fill="${grey}"/>`).join('')}
<text x="28" y="700" font-size="15" fill="${c['ink-muted']}">History · Politics · Economy · Demographics · Culture</text>

${heading(742, 'References')}
${[0, 1].map((i) => `<text x="28" y="${772 + i * 18}" font-size="12" fill="${c['ink-muted']}">${i + 1}.</text>${bar(46, 763 + i * 18, [300, 240][i]!)}`).join('')}

<rect x="28" y="806" width="584" height="30" rx="3" fill="${c.hover}" stroke="${grey}"/>
<text x="320" y="826" text-anchor="middle" font-size="14" font-weight="700" fill="${c['accent-text']}">Eurth topics</text>
<rect x="28" y="844" width="584" height="24" rx="3" fill="${c['surface-raised']}" stroke="${grey}"/>
<text x="38" y="861" font-size="13" fill="${c['ink-muted']}">Category: <tspan fill="${c['accent-text']}">${xml(name)}</tspan></text>

${dot(1, 408, 96)}${dot(2, 28, 82)}${dot(3, 28, 196)}${dot(4, 612, 412)}${dot(5, 612, 590)}${dot(6, 612, 734)}${dot(7, 28, 821)}${dot(8, 612, 856)}
</svg>`;
}

/**
 * A list as the wiki draws it once the flag shortcut exists: a miniature flag and the
 * country's name as a link, a line each. `mark` is the name to set in bold: yours.
 */
export function flagListArt(countries: { name: string; look: FlagLook }[], mark = ''): string {
  const c = light();
  const height = countries.length * 44 + 28;
  const rows = countries
    .map(
      (country, i) =>
        `<g transform="translate(24 ${20 + i * 44})">${standIn(country.look, c, 42)}</g><text x="80" y="${41 + i * 44}" font-size="20" fill="${c['accent-text']}" text-decoration="underline"${country.name === mark ? ' font-weight="700"' : ''}>${xml(country.name)}</text>`,
    )
    .join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 416 ${height}" width="416" height="${height}" font-family="${sansFace()}" role="img" aria-label="A list of countries, each with a miniature flag: ${xml(countries.map((x) => x.name).join(', '))}">
<rect x="1" y="1" width="414" height="${height - 2}" rx="6" fill="${c.paper}" stroke="${c['line-strong']}" stroke-width="2"/>
${rows}
</svg>`;
}

/** A category page as the wiki draws it: its title, the pages filed in it, and its pictures. */
export function categoryArt(name: string, pages: string[], look: FlagLook = 'bands'): string {
  const c = light();
  const grey = c['cat-silver'];
  const list = pages.map((page, i) => `<text x="${28 + (i % 2) * 190}" y="${120 + Math.floor(i / 2) * 28}" font-size="17" fill="${c['accent-text']}" text-decoration="underline">${xml(page)}</text>`).join('');
  const down = 120 + Math.ceil(pages.length / 2) * 28;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 416 ${down + 110}" width="416" height="${down + 110}" font-family="${sansFace()}" role="img" aria-label="The category page of ${xml(name)}">
<rect x="1" y="1" width="414" height="${down + 108}" rx="6" fill="${c.paper}" stroke="${c['line-strong']}" stroke-width="2"/>
<text x="28" y="44" font-size="24" font-weight="700" fill="${c.ink}">Category:${xml(name)}</text>
<rect x="28" y="56" width="360" height="1.5" fill="${grey}"/>
<text x="28" y="88" font-size="15" font-weight="700" fill="${c['ink-muted']}">Pages in this category</text>
${list}
<text x="28" y="${down + 10}" font-size="15" font-weight="700" fill="${c['ink-muted']}">Media in this category</text>
<g transform="translate(28 ${down + 24})">${standIn(look, c, 84)}</g>
<rect x="124" y="${down + 24}" width="56" height="56" rx="28" fill="${c.hover}" stroke="${grey}"/><path d="M152 ${down + 34}l14 10v14l-14 12-14-12v-14z" fill="${grey}"/>
</svg>`;
}

/**
 * A stretch of an article as grey lines of text with its links in blue: every mention linked
 * ("sea of blue"), or each page linked once. For the guide's house style.
 */
export function linksArt(every: boolean): string {
  const c = light();
  const grey = c['cat-silver'];
  // Each line: the widths of its words; a negative width is a link.
  const once = [[90, -70, 120, 60], [140, 80, 110], [60, 130, 90, 70], [150, 100, 60], [80, 70, 140]];
  const all = [[-90, -70, 120, -60], [-140, 80, -110], [60, -130, -90, 70], [-150, -100, 60], [-80, 70, -140]];
  const lines = (every ? all : once)
    .map((words, row) => {
      let x = 24;
      return words
        .map((w) => {
          const out = `<rect x="${x}" y="${68 + row * 26}" width="${Math.abs(w)}" height="10" rx="5" fill="${w < 0 ? c['eurth-blue'] : grey}"/>`;
          x += Math.abs(w) + 10;
          return out;
        })
        .join('');
    })
    .join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 416 210" width="416" height="210" font-family="${sansFace()}" role="img" aria-label="${every ? 'A paragraph in which nearly every word is a link' : 'A paragraph with one link'}">
<rect x="1" y="1" width="414" height="208" rx="6" fill="${c.paper}" stroke="${c['line-strong']}" stroke-width="2"/>
<text x="24" y="40" font-size="20" font-weight="700" fill="${c.ink}">Economy</text><rect x="24" y="50" width="368" height="1.5" fill="${grey}"/>
${lines}
</svg>`;
}

/**
 * The row of buttons under the wiki's editing box, with one of them marked: the one to press.
 * For the glossary's "Show preview".
 */
export function buttonsArt(labels: string[], marked: string): string {
  const c = light();
  let x = 20;
  const buttons = labels
    .map((label) => {
      const w = Math.round(label.length * 8.6 + 28);
      const on = label === marked;
      const out = `<rect x="${x}" y="20" width="${w}" height="36" rx="4" fill="${on ? c['eurth-blue-deep'] : c.hover}" stroke="${on ? c['eurth-blue-deep'] : c['cat-silver']}"/><text x="${x + w / 2}" y="43" text-anchor="middle" font-size="15" font-weight="700" fill="${on ? c.paper : c['ink-muted']}">${xml(label)}</text>`;
      x += w + 10;
      return out;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 416 76" width="416" height="76" font-family="${sansFace()}" role="img" aria-label="Buttons: ${xml(labels.join(', '))}">
<rect x="1" y="1" width="414" height="74" rx="6" fill="${c.paper}" stroke="${c['line-strong']}" stroke-width="2"/>
${buttons}
</svg>`;
}

/** A plain list of links under a title, as the wiki's "What links here" page draws it. */
export function linkListArt(title: string, pages: string[]): string {
  const c = light();
  const height = 70 + pages.length * 26;
  const list = pages
    .map((page, i) => `<circle cx="34" cy="${78 + i * 26}" r="3" fill="${c['ink-muted']}"/><text x="46" y="${84 + i * 26}" font-size="16" fill="${c['accent-text']}" text-decoration="underline">${xml(page)}</text>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 416 ${height}" width="416" height="${height}" font-family="${sansFace()}" role="img" aria-label="${xml(title)}: ${xml(pages.join(', '))}">
<rect x="1" y="1" width="414" height="${height - 2}" rx="6" fill="${c.paper}" stroke="${c['line-strong']}" stroke-width="2"/>
<text x="24" y="38" font-size="18" font-weight="700" fill="${c.ink}">${xml(title)}</text><rect x="24" y="50" width="368" height="1.5" fill="${c['cat-silver']}"/>
${list}
</svg>`;
}

/** A drawn picture as an address an <img> can show, with its size read from the drawing. */
export function pictureOf(svg: string, alt: string): { src: string; alt: string; width: number; height: number } {
  const size = /viewBox="0 0 (\d+) (\d+)"/.exec(svg);
  return { src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, alt, width: Number(size?.[1] ?? 416), height: Number(size?.[2] ?? 416) };
}
