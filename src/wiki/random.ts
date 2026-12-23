/**
 * A random country, for the Random button: the quickest way into the form for a newcomer. It
 * is invented from syllables, so no name is a real place on purpose, and every value goes
 * through clean() like anything else that arrives from outside the form.
 */
import { clean, type Country } from './model';

/** A number from 0 up to, not including, 1: Math.random, or a seeded one in tests. */
export type Roll = () => number;

const STARTS = ['Al', 'Bel', 'Cor', 'Dal', 'El', 'Fen', 'Gal', 'Hal', 'Is', 'Kal', 'Lor', 'Mar', 'Nor', 'Or', 'Pel', 'Ros', 'Sel', 'Tar', 'Val', 'Wes', 'Yr', 'Zan'];
const MIDDLES = ['', '', 'a', 'e', 'i', 'o', 'an', 'en', 'ar', 'or', 'ev', 'un'];
const ENDS = ['dor', 'mar', 'nia', 'land', 'wick', 'moor', 'heim', 'via', 'ros', 'stan', 'mere', 'gard', 'onia', 'ria', 'ven'];
const TOWN_ENDS = ['mouth', 'gate', 'ford', 'haven', 'burg', 'stad', 'port', 'holm', 'ton', 'bridge'];
const GIVEN = ['Aerin', 'Corin', 'Ines', 'Maelin', 'Ysolde', 'Tomas', 'Liv', 'Arvid', 'Sabela', 'Henrik', 'Oona', 'Davor', 'Mirela', 'Cael', 'Runa', 'Emeric'];
const FAMILY = ['Ostrevin', 'Kalluna', 'Ashdale', 'Tarrow', 'Verhoeven', 'Lindqvist', 'Marchetti', 'Okonjo', 'Dravik', 'Solberg', 'Castellan', 'Wren', 'Halloran', 'Petrakis'];
const MOTTOES = ['Steady against the tide', 'By tide and by lantern', 'Onward, patiently', 'We keep the gate', 'One river, many banks', 'Late, but with cake', 'The hills remember', 'Work, then weather'];
const COINS = ['mark', 'crown', 'florin', 'thaler', 'lira', 'shilling', 'ducat', 'pound'];

/** The kinds of state, each with the government, offices and parliament that usually go with it. */
export const KINDS = [
  { type: 'Republic', government: 'Parliamentary republic', head: 'President', chief: 'Prime Minister', house: 'National Assembly', event: 'Republic declared' },
  { type: 'Kingdom', government: 'Parliamentary constitutional monarchy', head: 'Queen', chief: 'First Minister', house: 'The Moot', event: 'Crowns united' },
  { type: 'Federation', government: 'Federal presidential republic', head: 'President', chief: 'Chancellor', house: 'Federal Council', event: 'Federation founded' },
  { type: 'Principality', government: 'Constitutional principality', head: 'Prince', chief: 'Chief Minister', house: 'Estates General', event: 'Charter granted' },
  { type: 'Commonwealth', government: 'Directorial republic', head: 'First Speaker', chief: 'Steward', house: 'Common Assembly', event: 'Commonwealth proclaimed' },
  { type: 'Grand Duchy', government: 'Constitutional monarchy', head: 'Grand Duke', chief: 'Minister of State', house: 'Chamber of Deputies', event: 'Constitution adopted' },
] as const;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** A random country with something in every part of the form but the footnotes. */
export function random(roll: Roll = Math.random): Country {
  const pick = <T>(list: readonly T[]): T => list[Math.min(list.length - 1, Math.floor(roll() * list.length))]!;
  const between = (low: number, high: number): number => low + Math.floor(roll() * (high - low + 1));
  const grouped = (value: number): string => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  const name = `${pick(STARTS)}${pick(MIDDLES)}${pick(ENDS)}`;
  const demonym = /a$/.test(name) ? `${name}n` : /land$/.test(name) ? `${name.slice(0, -4)}lander` : `${name}ian`;
  const kind = pick(KINDS);
  const capital = `${pick(STARTS)}${pick(MIDDLES)}${pick(TOWN_ENDS)}`;
  const area = between(12, 900) * 1000;
  const population = between(4, 900) * 100_000;
  const perHead = between(4, 62) * 1000;
  const billions = Math.max(1, Math.round((population * perHead) / 1e9));
  const letters = name.replace(/[^a-z]/gi, '').toUpperCase();
  const offset = between(-5, 9);

  return clean({
    conventional_long_name: `${kind.type} of ${name}`,
    common_name: name,
    national_motto: pick(MOTTOES),
    capital,
    largest_city: capital,
    official_languages: demonym,
    demonym,
    government_type: kind.government,
    leader_title1: kind.head,
    leader_name1: `${pick(GIVEN)} ${pick(FAMILY)}`,
    leader_title2: kind.chief,
    leader_name2: `${pick(GIVEN)} ${pick(FAMILY)}`,
    legislature: kind.house,
    sovereignty_type: 'Formation',
    established_event1: `Founding of ${capital}`,
    established_date1: String(between(820, 1490)),
    established_event2: kind.event,
    established_date2: `${between(1, 28)} ${pick(MONTHS)} ${between(1640, 1975)}`,
    area_km2: grouped(area),
    percent_water: (between(3, 120) / 10).toFixed(1),
    population_estimate: grouped(population),
    population_estimate_year: '2026',
    GDP_nominal: billions >= 1000 ? `$${(billions / 1000).toFixed(2)} trillion` : `$${billions} billion`,
    GDP_nominal_year: '2026',
    currency: `${demonym} ${pick(COINS)}`,
    currency_code: `${letters.slice(0, 2)}${pick(['M', 'C', 'F', 'T', 'L', 'S', 'D', 'P'])}`,
    utc_offset: offset === 0 ? '0' : offset > 0 ? `+${offset}` : String(offset),
    date_format: pick(['dd-mm-yyyy', 'yyyy-mm-dd', 'dd/mm/yyyy']),
    drives_on: pick(['left', 'right']),
    cctld: `.${letters.slice(0, 2).toLowerCase()}`,
    calling_code: `+${between(20, 99)}`,
  });
}
