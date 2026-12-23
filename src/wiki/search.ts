/**
 * The search in the section bar: type a few letters and find the field. It is forgiving, the
 * way a person asking for directions is understood: the start of a word is enough ("pop"),
 * so is a word from the middle of a label or from the help under it, an everyday word for
 * what the form calls something else ("money", "king", "phone"), and a word that is nearly
 * right ("captial", "goverment", "govt").
 *
 * Each typed word is first looked for as written. Only a word that is found nowhere that way
 * is read loosely, so a correct word never brings its near-misses along.
 */
import { FIELDS, GROUPS, type Field, type GroupId } from './fields';

export interface Hit {
  param: string;
  group: GroupId;
  /** How well it matches; the list comes best first. */
  score: number;
}

/** Lower case, without accents, and with "km²" read as "km2". */
const fold = (text: string): string =>
  text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** The words of a text. A parameter's name splits at its underscores and between letters and digits. */
const wordsOf = (text: string): string[] =>
  fold(text)
    .replace(/([a-z])(\d)/g, '$1 $2')
    .replace(/(\d)([a-z])/g, '$1 $2')
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/**
 * Everyday words for what the form calls something else. Each leads to words the labels use;
 * where it leads to two ("time zone"), a field must have both.
 */
export const ALSO: Record<string, string[]> = {
  money: ['currency'],
  cash: ['currency'],
  coin: ['currency'],
  king: ['leader'],
  queen: ['leader'],
  president: ['leader'],
  monarch: ['leader'],
  ruler: ['leader'],
  premier: ['leader'],
  chancellor: ['leader'],
  pm: ['leader'],
  parliament: ['legislature'],
  congress: ['legislature'],
  assembly: ['legislature'],
  senate: ['upper house'],
  size: ['area'],
  surface: ['area'],
  people: ['population', 'demonym'],
  inhabitants: ['population'],
  citizens: ['population', 'demonym'],
  nationality: ['demonym'],
  tongue: ['languages'],
  faith: ['religion'],
  church: ['religion'],
  song: ['anthem'],
  hymn: ['anthem'],
  slogan: ['motto'],
  crest: ['coat'],
  emblem: ['coat', 'symbol'],
  shield: ['coat'],
  banner: ['flag'],
  city: ['capital', 'largest city'],
  town: ['capital', 'largest city'],
  phone: ['calling'],
  telephone: ['calling'],
  dialling: ['calling'],
  dialing: ['calling'],
  web: ['internet'],
  website: ['internet'],
  tld: ['internet domain'],
  url: ['internet'],
  timezone: ['time zone'],
  clock: ['time zone'],
  dst: ['summer'],
  daylight: ['summer'],
  economy: ['gdp'],
  wealth: ['gdp'],
  income: ['gdp per head'],
  inequality: ['gini'],
  development: ['hdi'],
  independence: ['status', 'key event'],
  founded: ['key event'],
  founding: ['key event'],
  traffic: ['drives'],
  road: ['drives'],
  picture: ['file'],
  image: ['file'],
  saint: ['patron'],
  note: ['footnote'],
};

/** How many single-letter slips (one wrong, one missing, one extra, two swapped) turn `a` into `b`. */
export function slips(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const d: number[][] = Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i]![j] = Math.min(d[i]![j]!, d[i - 2]![j - 2]! + 1);
    }
  }
  return d[a.length]![b.length]!;
}

/** `typed` read as an abbreviation: its letters in order inside `word`, starting with the same one. */
const abbreviates = (typed: string, word: string): boolean => {
  if (typed.length < 3 || typed.length >= word.length || typed[0] !== word[0]) return false;
  let at = 0;
  for (const letter of word) if (letter === typed[at]) at += 1;
  return at === typed.length;
};

/** A typed word against one word of a field, as written: the whole word, its start, or a part of it. */
function exactly(typed: string, word: string): number {
  if (word === typed) return 6;
  if (word.startsWith(typed)) return 5;
  if (typed.length >= 3 && word.includes(typed)) return 4;
  return 0;
}

/** The same, read loosely: a slip or two, a slip in the start of a longer word, or an abbreviation. */
function loosely(typed: string, word: string): number {
  const allowed = typed.length >= 8 ? 2 : typed.length >= 4 ? 1 : 0;
  if (allowed && Math.abs(typed.length - word.length) <= allowed && slips(typed, word) <= allowed) return 3;
  if (typed.length >= 5 && word.length > typed.length && slips(typed, word.slice(0, typed.length)) <= 1) return 2;
  if (abbreviates(typed, word)) return 1;
  return 0;
}

interface Indexed {
  field: Field;
  at: number;
  label: string[];
  param: string[];
  help: string[];
}

const INDEX: Indexed[] = FIELDS.map((field, at) => ({ field, at, label: wordsOf(field.label), param: wordsOf(field.param), help: wordsOf(field.help) }));

const best = (typed: string, words: string[], how: (typed: string, word: string) => number): number => words.reduce((most, word) => Math.max(most, how(typed, word)), 0);

/** One typed word against a field: its label counts most, then its parameter, then (as written only) its help. */
function wordScore(typed: string, entry: Indexed, loose: boolean): number {
  const how = loose ? loosely : exactly;
  const label = best(typed, entry.label, how) * 3;
  const param = best(typed, entry.param, how) * 2;
  // The help is a sentence: only whole words and their starts count there, or everything matches.
  const inHelp = loose || typed.length < 3 ? 0 : best(typed, entry.help, exactly);
  return Math.max(label, param, inHelp >= 5 ? inHelp : 0);
}

/** A typed word, or the words it is an everyday name for, against a field. */
function score(typed: string, entry: Indexed, loose: boolean): number {
  let most = wordScore(typed, entry, loose);
  if (!loose) {
    for (const phrase of ALSO[typed] ?? []) {
      const parts = wordsOf(phrase).map((word) => Math.max(best(word, entry.label, exactly) * 3, best(word, entry.param, exactly) * 2));
      // Every word of the phrase must be there; a find by another name ranks a little under a find by its own.
      if (parts.every((part) => part > 0)) most = Math.max(most, Math.min(...parts) - 1);
    }
  }
  return most;
}

/** The fields that match what was typed, best first, then in the form's order. */
export function searchFields(query: string): Hit[] {
  const typed = wordsOf(query.slice(0, 100)).slice(0, 6);
  if (!typed.length) return [];

  // A word found nowhere as written is read loosely; the others stay strict.
  const loose = typed.map((word) => !INDEX.some((entry) => score(word, entry, false) > 0));
  const whole = typed.join(' ');
  const hits: (Hit & { at: number })[] = [];
  for (const entry of INDEX) {
    const scores = typed.map((word, i) => score(word, entry, loose[i]!));
    if (scores.some((s) => s === 0)) continue;
    let total = scores.reduce((sum, s) => sum + s, 0);
    if (entry.label.join(' ') === whole) total += 10;
    // Between equals, the everyday field comes before the rare one.
    if (!entry.field.more) total += 0.5;
    hits.push({ param: entry.field.param, group: entry.field.group, score: total, at: entry.at });
  }

  // Nothing by field: perhaps the name of a section, which finds everything in it.
  if (!hits.length) {
    const groups = GROUPS.filter((group) => typed.every((word) => wordsOf(group.label).some((w) => exactly(word, w) > 0 || loosely(word, w) >= 2)));
    for (const entry of INDEX) if (groups.some((group) => group.id === entry.field.group)) hits.push({ param: entry.field.param, group: entry.field.group, score: 1, at: entry.at });
  }

  return hits.sort((a, b) => b.score - a.score || a.at - b.at).map(({ param, group, score: s }) => ({ param, group, score: s }));
}
