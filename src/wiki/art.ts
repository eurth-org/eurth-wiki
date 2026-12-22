/**
 * The infobox as a small picture, for the sharing image: a light, bordered box with a title, a
 * flag and a few rows, as a wiki draws it. A picture can't use the stylesheet's custom
 * properties, so the colours are read from the same tokens, as plain values.
 */
import { resolveColors } from '@eurth/style';
import tokens from '@eurth/style/tokens.json';
import { preview } from './infobox';
import type { Country } from './model';

const xml = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The rows that say most in least space, in the infobox's order. */
const SHOWN = ['capital', 'demonym', 'government_type', 'legislature', 'area_km2', 'population_estimate', 'currency'];

/**
 * `flag` is the address of the nation's own flag (svgDataUrl() of the one in its profile); it is
 * only ever drawn as an image inside this picture. Without one, a stand-in flag is drawn.
 */
export function infoboxArt(country: Country, rows = 7, flag = ''): string {
  const c = resolveColors(tokens, 'light');
  const box = preview(country);
  const list = box.rows.filter((row) => SHOWN.includes(row.param)).slice(0, rows);
  const sans = xml(tokens.type.families.sans);
  const height = 250 + list.length * 40;
  const lines = list
    .map((row, i) => {
      const y = 232 + i * 40;
      const shown = row.shown.length > 24 ? `${row.shown.slice(0, 23)}…` : row.shown;
      return `<text x="24" y="${y}" font-size="19" font-weight="700" fill="${c.ink}">${xml(row.label.split(' (')[0]!.replace('Capital and largest city', 'Capital'))}</text><text x="164" y="${y}" font-size="19" fill="${c.ink}">${xml(shown)}</text>`;
    })
    .join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 416 ${height}" width="416" height="${height}" font-family="${sans}" role="img" aria-label="An infobox for ${xml(box.title)}">
<rect x="1" y="1" width="414" height="${height - 2}" rx="2" fill="${c['surface-raised']}" stroke="${c['line-strong']}" stroke-width="2"/>
<text x="208" y="44" text-anchor="middle" font-size="24" font-weight="700" fill="${c.ink}">${xml(box.title)}</text>
${
  /^data:image\/svg\+xml[;,]/.test(flag)
    ? `<image x="118" y="64" width="180" height="120" preserveAspectRatio="xMidYMid meet" href="${xml(flag)}"/>`
    : `<g transform="translate(118 64)"><rect width="180" height="120" fill="${c.paper}"/><rect width="180" height="40" fill="${c['eurth-blue-deep']}"/><rect y="80" width="180" height="40" fill="${c['eurth-blue-deep']}"/><circle cx="90" cy="60" r="13" fill="${c['cat-amber']}"/><rect width="180" height="120" fill="none" stroke="${c['line-strong']}"/></g>`
}
${lines}
</svg>`;
}

/**
 * A few lines of wikitext as a small picture, for the guide and the glossary: set in the
 * monospaced face on a light card, the way a wiki's editor shows them. Long lines are cut.
 */
export function wikitextArt(wikitext: string, columns = 34): string {
  const c = resolveColors(tokens, 'light');
  const lines = wikitext.split('\n').map((text) => (text.length > columns ? `${text.slice(0, columns - 1)}…` : text));
  const width = Math.round(columns * 10.9) + 48;
  const height = lines.length * 30 + 34;
  const mono = xml(tokens.type.families.mono);
  const text = lines.map((line, i) => `<text x="24" y="${40 + i * 30}" xml:space="preserve">${xml(line)}</text>`).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" font-family="${mono}" font-size="18" fill="${c.ink}" role="img" aria-label="Wikitext: ${xml(lines.join(' '))}">
<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="6" fill="${c['surface-raised']}" stroke="${c['line-strong']}" stroke-width="2"/>
${text}
</svg>`;
}

/** A drawn picture as an address an <img> can show, with its size read from the drawing. */
export function pictureOf(svg: string, alt: string): { src: string; alt: string; width: number; height: number } {
  const size = /viewBox="0 0 (\d+) (\d+)"/.exec(svg);
  return { src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, alt, width: Number(size?.[1] ?? 416), height: Number(size?.[2] ?? 416) };
}
