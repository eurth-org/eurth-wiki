/**
 * The name a reader gave the guide, shared by every island on the page: the box that asks for
 * it, the snippets that are written with it, the checklist that congratulates it. It lives in
 * memory only, and is gone when the page closes.
 */
import { pageTitle } from '../../wiki/infobox';
import type { Country } from '../../wiki/model';

/** The guide's own example, shown until the reader types a name. */
export const EXAMPLE = 'Teland';

export const nation = $state({ name: '' });

/** The name the page is written for: the reader's, made fit for a wiki title, or the example's. */
export const named = (): string => pageTitle(nation.name) || EXAMPLE;

/** A country with only that name, for the code that writes the snippets. */
export const asCountry = (): Country => ({ common_name: named() });
