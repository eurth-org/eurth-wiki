// The search in the section bar: a few letters find the field, and so does a near miss.
import { readFileSync } from 'node:fs';
import { describe as group, expect, it } from 'vitest';
import { FIELD, FIELDS, GROUPS } from '../src/wiki/fields';
import { GROUP_ICONS, GROUP_SWATCHES } from '../src/wiki/icons';
import { ALSO, searchFields, slips } from '../src/wiki/search';

const found = (query: string) => searchFields(query).map((hit) => hit.param);
const first = (query: string) => found(query)[0];

group('the field search', () => {
  it('finds nothing for nothing', () => {
    expect(found('')).toEqual([]);
    expect(found('   ')).toEqual([]);
    expect(found('?!')).toEqual([]);
    expect(found('xyzzy')).toEqual([]);
  });

  it('finds a field by its label, whatever the capitals or accents', () => {
    expect(first('capital')).toBe('capital');
    expect(first('CAPITAL')).toBe('capital');
    expect(first('Cápital')).toBe('capital');
    expect(first('currency')).toBe('currency');
    expect(first('demonym')).toBe('demonym');
    expect(first('official name')).toBe('conventional_long_name');
  });

  it('finds a field by the start of a word', () => {
    expect(found('pop')).toEqual(expect.arrayContaining(['population_estimate', 'population_census', 'population_density_km2']));
    expect(first('pop')).toBe('population_estimate');
    expect(first('legis')).toBe('legislature');
    expect(found('anth')).toEqual(['national_anthem', 'royal_anthem']);
  });

  it('finds a field by its parameter name', () => {
    expect(first('cctld')).toBe('cctld');
    expect(first('conventional_long_name')).toBe('conventional_long_name');
    expect(first('utc_offset')).toBe('utc_offset');
    expect(found('iso3166code')).toEqual(['iso3166code']);
  });

  it('wants every typed word', () => {
    expect(found('leader name')).toEqual(['leader_name1', 'leader_name2']);
    expect(found('population year')).toEqual(['population_estimate_year', 'population_census_year']);
    expect(found('gdp head')).toHaveLength(4);
    expect(found('capital xyzzy')).toEqual([]);
  });

  it('forgives a slip of the keyboard', () => {
    expect(found('captial')).toEqual(['capital']);
    expect(first('goverment')).toBe('government_type');
    expect(first('curency')).toBe('currency');
    expect(first('legislatrue')).toBe('legislature');
    expect(found('anthm')).toEqual(['national_anthem', 'royal_anthem']);
    expect(first('densty')).toBe('population_density_km2');
  });

  it('reads an abbreviation', () => {
    expect(first('govt')).toBe('government_type');
    expect(first('pop est')).toBe('population_estimate');
  });

  it('knows the everyday word for a field', () => {
    expect(first('money')).toBe('currency');
    expect(first('king')).toBe('leader_title1');
    expect(first('phone')).toBe('calling_code');
    expect(first('timezone')).toBe('time_zone');
    expect(first('parliament')).toBe('legislature');
    expect(first('size')).toBe('area_km2');
    expect(first('website')).toBe('cctld');
    expect(first('senate')).toBe('upper_house');
  });

  it('never lets a correct word bring its near misses along', () => {
    // "area" is a word of its own: "are" plus a letter must not find it by a slip.
    for (const hit of searchFields('flag')) expect(FIELD[hit.param]!.label.toLowerCase() + hit.param).toContain('flag');
    expect(found('capital')).not.toContain('calling_code');
  });

  it('puts the best match first, and the everyday field before the rare one', () => {
    expect(found('capital')[0]).toBe('capital');
    expect(found('flag')[0]).toBe('image_flag');
    expect(found('area').indexOf('area_km2')).toBeLessThan(found('area').indexOf('area_rank'));
    const scores = searchFields('name').map((hit) => hit.score);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
  });

  it('falls back on the name of a section', () => {
    expect(found('politics')).toEqual(FIELDS.filter((f) => f.group === 'politics').map((f) => f.param));
    expect(found('histroy')).toEqual(FIELDS.filter((f) => f.group === 'history').map((f) => f.param));
  });

  it('only ever names fields that exist, each once, with its own section', () => {
    for (const query of ['a', 'e', 'name', 'year', 'rank', 'map', 'the', 'of']) {
      const hits = searchFields(query);
      expect(new Set(hits.map((hit) => hit.param)).size).toBe(hits.length);
      for (const hit of hits) expect(FIELD[hit.param]?.group).toBe(hit.group);
    }
  });

  it('stays quick and calm on a long or odd query', () => {
    expect(() => searchFields('a'.repeat(5000))).not.toThrow();
    expect(() => searchFields('<script>alert(1)</script> [[x]] {{y}}')).not.toThrow();
    expect(found('one two three four five six seven eight')).toEqual([]);
  });

  it('has every everyday word lead somewhere', () => {
    for (const [word, phrases] of Object.entries(ALSO)) {
      expect(word).toBe(word.toLowerCase());
      expect(found(word).length, word).toBeGreaterThan(0);
      for (const phrase of phrases) expect(found(phrase).length, `${word} → ${phrase}`).toBeGreaterThan(0);
    }
  });

  it('can reach every field by its own label and by its parameter', () => {
    for (const field of FIELDS) {
      expect(found(field.label), field.label).toContain(field.param);
      expect(found(field.param), field.param).toContain(field.param);
    }
  });
});

group('slips', () => {
  it('counts wrong, missing, extra and swapped letters', () => {
    expect(slips('capital', 'capital')).toBe(0);
    expect(slips('captial', 'capital')).toBe(1);
    expect(slips('capitl', 'capital')).toBe(1);
    expect(slips('capitall', 'capital')).toBe(1);
    expect(slips('kapital', 'capital')).toBe(1);
    expect(slips('', 'abc')).toBe(3);
  });
});

group('the section colours', () => {
  it('gives every section an icon and a colour of its own', () => {
    for (const section of GROUPS) {
      expect(GROUP_ICONS[section.id]).toBeTruthy();
      expect(GROUP_SWATCHES[section.id]).toBeTruthy();
    }
    const swatches = Object.values(GROUP_SWATCHES);
    expect(new Set(swatches).size).toBe(swatches.length);
  });

  it('has a tint class in the creator for every colour, drawn from the suite', () => {
    const creator = readFileSync(new URL('../src/ui/Creator.svelte', import.meta.url), 'utf8');
    for (const swatch of Object.values(GROUP_SWATCHES)) expect(creator).toContain(`.tint-${swatch}) {\n    --swatch: var(--cat-${swatch});`);
  });
});

group('the section bar', () => {
  const bar = readFileSync(new URL('../src/ui/SectionNav.svelte', import.meta.url), 'utf8');
  const style = bar.slice(bar.indexOf('<style>'));

  it('is flat: no suite button on a link, no shadow drawn as an underline, no gradient', () => {
    expect(bar).not.toContain('eu-btn');
    expect(style).not.toMatch(/box-shadow:\s*inset/);
    expect(style).not.toMatch(/gradient/);
    expect(style).toMatch(/a\[aria-current\] \{\s*border-bottom-color: var\(--swatch/);
  });

  // The row once stood still while the page moved: each list item is its own offset parent, so
  // a link's offsetLeft says nothing about its place in the row.
  it('follows the page by where the link is on the screen, not by offsetLeft', () => {
    expect(bar).not.toMatch(/link\.offsetLeft/);
    expect(bar).toContain('link.getBoundingClientRect().left - list.getBoundingClientRect().left + list.scrollLeft');
  });

  it('keeps its single keys quiet when About has them switched off, and lists them there', () => {
    expect(bar).toContain('!shortcutsOn()');
    const config = readFileSync(new URL('../eurth.config.mjs', import.meta.url), 'utf8');
    for (const key of ['/', '[', ']']) expect(config).toContain(`{ keys: '${key}',`);
  });

  it('is pinned under the name line, never at the top of the screen', () => {
    expect(style).toContain('top: var(--eu-sticky-top, 0px);');
  });
});
