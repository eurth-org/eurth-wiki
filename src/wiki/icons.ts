/**
 * The icons Wiki gives its own things, and the colour each is drawn in, so a section of the
 * form, its link in the section bar and its card in the guide all carry the same one.
 */
import {
  faAsterisk,
  faChartSimple,
  faCoins,
  faEarthEurope,
  faFlag,
  faLandmark,
  faLanguage,
  faMasksTheater,
  faMountainSun,
  faPeopleGroup,
  faScroll,
  faSignature,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons';
import type { GroupId } from './fields';

/** The eight parts of the infobox, as the form groups them. */
export const GROUP_ICONS: Record<GroupId, IconDefinition> = {
  names: faSignature,
  symbols: faFlag,
  geography: faEarthEurope,
  demographics: faPeopleGroup,
  politics: faLandmark,
  history: faScroll,
  statistics: faChartSimple,
  footnotes: faAsterisk,
};

/** The seven sections of a country page, by their headings. */
export const SECTION_ICONS: Record<string, IconDefinition> = {
  Etymology: faLanguage,
  Geography: faMountainSun,
  History: faScroll,
  Politics: faLandmark,
  Economy: faCoins,
  Demographics: faPeopleGroup,
  Culture: faMasksTheater,
};

/**
 * Each section's colour, as Governmint gives each of its sections one: Eurth's forum category
 * colours (the cat- tokens of @eurth/style), for the icon only, never for text or a ground.
 */
export type Swatch = 'teal' | 'sky' | 'green' | 'amber' | 'red' | 'vermilion' | 'lime' | 'grey' | 'cerulean';
export const GROUP_SWATCHES: Record<GroupId | 'page', Swatch> = {
  names: 'teal',
  symbols: 'sky',
  geography: 'green',
  demographics: 'amber',
  politics: 'red',
  history: 'vermilion',
  statistics: 'lime',
  footnotes: 'grey',
  page: 'cerulean',
};

/** A swatch as a CSS colour. */
export const swatchColor = (swatch: Swatch): string => `var(--cat-${swatch})`;
