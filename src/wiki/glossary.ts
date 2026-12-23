/**
 * The glossary's words. Each term knows where it belongs: the step of the guide that uses it
 * and, where the creator has a field or a section for it, where to fill it in. A definition
 * links to other terms the way a wiki does, with the term's id in double square brackets:
 * [[template]], or [[red-link|red links]] to show other words. A test holds every one of
 * those links to a term, a guide section and a field that exist.
 */
import {
  faAlignLeft,
  faBone,
  faChartSimple,
  faClock,
  faCode,
  faCoins,
  faCrown,
  faEye,
  faFileLines,
  faFlag,
  faFlask,
  faFolderOpen,
  faGlobe,
  faHeading,
  faImage,
  faImages,
  faLandmark,
  faLink,
  faLinkSlash,
  faListUl,
  faMagnifyingGlass,
  faPeopleGroup,
  faPhone,
  faPuzzlePiece,
  faQuoteRight,
  faRightLeft,
  faScrewdriverWrench,
  faSignature,
  faSitemap,
  faSliders,
  faStamp,
  faTableList,
  faTriangleExclamation,
  faUpload,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons';
import type { GuideSection } from './guide';

export interface Term {
  id: string;
  term: string;
  icon: IconDefinition;
  /** A sentence or two, with links to other terms as [[id]] or [[id|words to show]]. */
  definition: string;
  /** Other names for the same thing. */
  also?: string[];
  /** Related terms. */
  see?: string[];
  /** The section of the guide that uses it. */
  guide?: GuideSection;
  /** Where the creator asks for it: a field's parameter ("capital") or a section's id ("#page"). */
  creator?: string;
}

export interface TermGroup {
  id: string;
  title: string;
  icon: IconDefinition;
  intro: string;
  terms: Term[];
}

export const GLOSSARY: TermGroup[] = [
  {
    id: 'parts',
    title: 'The parts of a page',
    icon: faFileLines,
    intro: 'A country page from top to bottom, in the order the guide draws it.',
    terms: [
      {
        id: 'infobox',
        term: 'Infobox',
        icon: faTableList,
        definition: 'The panel at the top right of a page that gives the key facts at a glance. A country page uses the [[template]] called Infobox country, and each fact in it is one [[parameter]].',
        see: ['red-link'],
        guide: 'page',
        creator: '#names',
      },
      {
        id: 'notice',
        term: 'Under construction notice',
        icon: faTriangleExclamation,
        definition: 'A banner at the top of a page that says it is still being written. The tutorial puts one on every new country page, so readers know to come back.',
        see: ['sandbox'],
        guide: 'page',
      },
      {
        id: 'lead',
        term: 'Lead',
        icon: faAlignLeft,
        definition: 'The opening of an article, above the first [[heading]]. Its first sentence says what the country is and where; three short paragraphs sum up the rest of the page.',
        also: ['Opening', 'Introduction'],
        see: ['skeleton'],
        guide: 'page',
      },
      {
        id: 'skeleton',
        term: 'Page skeleton',
        icon: faBone,
        definition: 'A page with every [[heading]] in place and nothing under them yet. This tool writes one for you, with a question to answer under each.',
        see: ['lead'],
        guide: 'page',
        creator: '#page',
      },
      {
        id: 'gallery',
        term: 'Gallery',
        icon: faImages,
        definition: 'A row of pictures with captions, written between gallery tags. The Geography section starts with five, to swap for your own.',
        see: ['thumbnail'],
        guide: 'page',
      },
      {
        id: 'thumbnail',
        term: 'Thumbnail',
        icon: faImage,
        definition: 'A picture shown small, in a frame with its caption, by the word "thumb" in its link. On IIWiki every picture in the text is written this way.',
        see: ['gallery', 'upload'],
        guide: 'house-style',
      },
      {
        id: 'reference',
        term: 'Reference',
        icon: faQuoteRight,
        definition: 'A note that says where a fact comes from, written between ref tags. The reflist [[template]] gathers them at the foot of the page.',
        also: ['Footnote', 'Citation'],
        guide: 'page',
      },
      {
        id: 'navbox',
        term: 'Navbox',
        icon: faSitemap,
        definition: 'A box of links at the foot of a page that ties related pages together, such as every nation of Eurth. It is a [[template]], and a draft in a [[sandbox]] leaves it off.',
        see: ['category'],
        guide: 'before',
        creator: '#page',
      },
      {
        id: 'category',
        term: 'Category',
        icon: faFolderOpen,
        definition: 'A list that a page files itself in, by one line at its very end. Readers browse categories, so a draft stays out of them. Your country gets a category of its own.',
        see: ['navbox', 'lists'],
        guide: 'category',
      },
    ],
  },
  {
    id: 'signs',
    title: 'The signs of wikitext',
    icon: faCode,
    intro: 'Five signs do nearly all the work: two kinds of brackets, the pipe, the equals sign and the tag.',
    terms: [
      {
        id: 'wikitext',
        term: 'Wikitext',
        icon: faCode,
        definition: 'The markup a wiki page is written in: plain text with a few signs for a [[heading]], a [[wikilink|link]], a picture or a [[template]].',
        also: ['Wiki markup', 'Wikicode'],
        guide: 'page',
      },
      {
        id: 'template',
        term: 'Template',
        icon: faPuzzlePiece,
        definition: 'A reusable piece of a wiki, called by its name in double curly brackets. The wiki swaps the call for the finished piece, such as an [[infobox]] or a [[navbox]].',
        see: ['parameter', 'flag-shortcut'],
        guide: 'page',
      },
      {
        id: 'parameter',
        term: 'Parameter',
        icon: faSliders,
        definition: 'One named value handed to a [[template]], on a line that starts with a pipe: the name, an equals sign, the value. An empty one draws nothing, so nobody has to fill in all of them.',
        see: ['infobox'],
        guide: 'page',
      },
      {
        id: 'wikilink',
        term: 'Wikilink',
        icon: faLink,
        definition: 'A link to another page of the same wiki: its title in double square brackets. House style is one link to a page in each section, and no more.',
        see: ['piped-link', 'red-link'],
        guide: 'house-style',
      },
      {
        id: 'piped-link',
        term: 'Piped link',
        icon: faRightLeft,
        definition: 'A [[wikilink]] that shows other words than the title of the page it leads to: the title first, then a pipe, then the words to show.',
        guide: 'house-style',
      },
      {
        id: 'red-link',
        term: 'Red link',
        icon: faLinkSlash,
        definition: 'A link to a page or a picture that doesn\'t exist yet, which the wiki draws in red. Click one to start the page, or to [[upload]] the file under exactly that name. A fresh [[infobox]] is full of them.',
        guide: 'flags',
      },
      {
        id: 'heading',
        term: 'Heading',
        icon: faHeading,
        definition: 'A line between equals signs. Two on each side start a section; three start a section inside it. The page\'s table of contents builds itself from them.',
        see: ['skeleton'],
        guide: 'page',
      },
    ],
  },
  {
    id: 'work',
    title: 'Where the work happens',
    icon: faScrewdriverWrench,
    intro: 'The places and buttons of the wiki itself.',
    terms: [
      {
        id: 'sandbox',
        term: 'Sandbox',
        icon: faFlask,
        definition: 'A page under your own user name for drafts and experiments. Nothing in it counts as published, so it leaves off the [[navbox|navboxes]] and the [[category]].',
        see: ['show-preview'],
        guide: 'before',
        creator: '#page',
      },
      {
        id: 'show-preview',
        term: 'Show preview',
        icon: faEye,
        definition: 'The button beside "Save changes" that draws the page without saving it. Press it after every paste: a missing bracket shows at once, and nobody else sees it.',
        also: ['Preview'],
        guide: 'shortcut',
      },
      {
        id: 'upload',
        term: 'Upload',
        icon: faUpload,
        definition: 'Putting a picture on the wiki. A [[red-link|red link]] to a file opens the uploader with the right name already typed, which is the whole trick.',
        see: ['thumbnail'],
        guide: 'flags',
        creator: 'image_flag',
      },
      {
        id: 'flag-shortcut',
        term: 'Flag shortcut',
        icon: faFlag,
        definition: 'A small [[template]] of your own, named "Country data" and your country, that lets any page show your flag in miniature beside your name.',
        also: ['Country data template'],
        see: ['lists'],
        guide: 'shortcut',
      },
      {
        id: 'lists',
        term: 'Lists',
        icon: faListUl,
        definition: 'The pages that collect Eurth\'s nations: by name, by size, by government. Each list has rules of its own, and most are in alphabetical order.',
        see: ['category', 'flag-shortcut'],
        guide: 'lists',
      },
      {
        id: 'what-links-here',
        term: 'What links here',
        icon: faMagnifyingGlass,
        definition: 'A page in the wiki\'s toolbox that lists every page linking to the one you are on. It finds the loose ends when a nation retires.',
        guide: 'removing',
      },
    ],
  },
  {
    id: 'facts',
    title: 'The facts in the box',
    icon: faChartSimple,
    intro: 'What the infobox asks for, where the word is not an everyday one.',
    terms: [
      {
        id: 'common-name',
        term: 'Common name',
        icon: faSignature,
        definition: 'The short name people use day to day: "Teland", not "Republic of Teland". The page and the image files are named after it.',
        see: ['official-name'],
        creator: 'common_name',
      },
      {
        id: 'official-name',
        term: 'Official name',
        icon: faStamp,
        definition: 'The full, formal name of a state, as its constitution writes it: "Republic of Teland". Wikis call it the conventional long name.',
        also: ['Conventional long name'],
        see: ['common-name'],
        creator: 'conventional_long_name',
      },
      {
        id: 'demonym',
        term: 'Demonym',
        icon: faPeopleGroup,
        definition: 'The word for the people of a place: Telandic for Teland, Belgian for Belgium.',
        creator: 'demonym',
      },
      {
        id: 'head-of-state',
        term: 'Head of state',
        icon: faCrown,
        definition: 'The person who stands for the state: a president, a monarch. The infobox gives the title and the name, and the head of government beside them.',
        see: ['legislature'],
        creator: 'leader_title1',
      },
      {
        id: 'legislature',
        term: 'Legislature',
        icon: faLandmark,
        definition: 'The body that makes the laws: a parliament, an assembly, a moot. A second line names its two houses, if it has two.',
        creator: 'legislature',
      },
      {
        id: 'gdp',
        term: 'GDP (nominal)',
        icon: faCoins,
        definition: 'Everything a country produces in a year, valued at current prices, usually in US dollars. Divided by the population it is GDP per head, which the creator works out for you.',
        creator: 'GDP_nominal',
      },
      {
        id: 'utc-offset',
        term: 'UTC offset',
        icon: faClock,
        definition: 'How far a country\'s clocks run ahead of or behind Coordinated Universal Time, in hours: +1 for Teland.',
        also: ['Time zone'],
        creator: 'utc_offset',
      },
      {
        id: 'calling-code',
        term: 'Calling code',
        icon: faPhone,
        definition: 'The digits dialled to reach a country from abroad, written with a plus sign: +32.',
        creator: 'calling_code',
      },
      {
        id: 'internet-domain',
        term: 'Internet domain',
        icon: faGlobe,
        definition: 'The ending of a country\'s web addresses, two letters after a dot: .be for Belgium.',
        also: ['Country code top-level domain', 'ccTLD'],
        creator: 'cctld',
      },
    ],
  },
];

export const TERMS: Term[] = GLOSSARY.flatMap((group) => group.terms);

/** A definition in pieces: plain words, and links to other terms. */
export interface Piece {
  text: string;
  /** The id of the term this piece links to. */
  to?: string;
}

const LINK = /\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g;

/** Split a definition at its [[links]]. A link without words of its own shows the term's name, in lower case. */
export function pieces(definition: string): Piece[] {
  const names = new Map(TERMS.map((term) => [term.id, term.term.toLowerCase()]));
  const out: Piece[] = [];
  let at = 0;
  for (const found of definition.matchAll(LINK)) {
    if (found.index > at) out.push({ text: definition.slice(at, found.index) });
    out.push({ text: found[2] ?? names.get(found[1]!) ?? found[1]!, to: found[1]! });
    at = found.index + found[0].length;
  }
  if (at < definition.length) out.push({ text: definition.slice(at) });
  return out;
}

/** A definition as plain words, for search engines and for searching the page. */
export const plainWords = (definition: string): string =>
  pieces(definition)
    .map((piece) => piece.text)
    .join('');

/** Where the creator asks for a term: the address that opens its section, or puts the cursor in its field. */
export const creatorLink = (creator: string): string => (creator.startsWith('#') ? `/${creator}` : `/#f-${creator}`);
