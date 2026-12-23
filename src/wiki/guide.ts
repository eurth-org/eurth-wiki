/**
 * The guide's sections, in order: their ids are what the glossary and the examples link to,
 * so they live here, where a test can hold every such link to a section that exists.
 */
export const GUIDE_SECTIONS = [
  { id: 'before', label: 'Before you begin' },
  { id: 'page', label: '1. Create the country page', step: 1 },
  { id: 'flags', label: '2. Add the flags', step: 2 },
  { id: 'shortcut', label: '3. Create the flag shortcut', step: 3 },
  { id: 'category', label: '4. Create the category', step: 4 },
  { id: 'lists', label: '5. Add it to the lists', step: 5 },
  { id: 'done', label: 'Tick it off' },
  { id: 'house-style', label: 'House style' },
  { id: 'removing', label: 'Removing a country' },
  { id: 'sources', label: 'Sources' },
] as const;

export type GuideSection = (typeof GUIDE_SECTIONS)[number]['id'];
