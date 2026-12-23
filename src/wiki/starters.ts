/**
 * Starters, for the Examples page: a kind of state with the government, the offices and the
 * parliament that usually go with it already filled in, and no name yet. They use the same
 * kinds as the Random button, and only fields the form has.
 */
import type { FlagLook } from './art';
import { clean, type Country } from './model';
import { KINDS } from './random';

export interface Starter {
  id: string;
  /** The kind of state: "Kingdom". */
  name: string;
  /** One line about it, not entirely serious. */
  note: string;
  /** The stand-in flag its picture flies. */
  look: FlagLook;
  country: Country;
}

const NOTES: Record<(typeof KINDS)[number]['type'], { note: string; look: FlagLook }> = {
  Republic: { note: 'A president for the ribbon-cutting and a prime minister for the blame.', look: 'pale' },
  Kingdom: { note: 'A crown, a parliament, and a long argument about which of them matters.', look: 'cross' },
  Federation: { note: 'Several states that agreed on a flag and on little else.', look: 'canton' },
  Principality: { note: 'Small, old, and richer than it looks.', look: 'quarters' },
  Commonwealth: { note: 'Nobody is in charge, on purpose. The meetings run long.', look: 'disc' },
  'Grand Duchy': { note: 'A duchy, but grand. The title does most of the work.', look: 'chevron' },
};

/** One starter for each kind of state, in the order the page shows them. */
export function starters(): Starter[] {
  return KINDS.map((kind) => ({
    id: kind.type.toLowerCase().replace(/\s+/g, '-'),
    name: kind.type,
    ...NOTES[kind.type],
    country: clean({
      government_type: kind.government,
      leader_title1: kind.head,
      leader_title2: kind.chief,
      legislature: kind.house,
      sovereignty_type: 'Formation',
      established_event1: kind.event,
    }),
  }));
}
