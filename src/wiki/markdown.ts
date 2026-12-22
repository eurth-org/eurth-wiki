/**
 * The country as Markdown, for the forum and for wikis that take it: its name, a sentence or
 * two, the infobox's rows as a table, and the link that brings the form back. Whatever was
 * typed is written literally (markdownText, markdownTable), so none of it turns into markup.
 */
import { markdownTable, markdownText } from '@eurth/style';
import { describe, nameOf, preview } from './infobox';
import type { Country } from './model';

export function markdown(country: Country, link: string): string {
  const box = preview(country);
  const name = nameOf(country);
  const parts = [`# ${markdownText(box.title || name || 'A country page')}`, markdownText(describe(country))];
  const rows = [...box.top, ...box.rows].map((row) => [row.label, row.shown]);
  if (rows.length) parts.push(markdownTable(['', name || 'Country'], rows));
  parts.push(`[Open ${markdownText(name || 'this country')} in Wiki](${link})`);
  return `${parts.join('\n\n')}\n`;
}
