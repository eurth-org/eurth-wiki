<script lang="ts">
  /*
   * The section bar, after Governmint's (gov.eurth.org): a band across the page, straight
   * under the pinned name line, with a search box and one link per section of the form. Each
   * link has its section's icon in the section's own colour; the one you are in is bold and
   * underlined in that colour. Where the row doesn't fit it scrolls sideways, with an arrow on
   * the side that holds more.
   *
   * The search finds a field by a few letters (src/wiki/search.ts); the tool decides what a
   * match looks like and goes to it. Enter steps to the next match, Shift+Enter to the one
   * before, Escape clears. Governmint's keys work here too: / goes to the search, and [ and ]
   * to the section before and after.
   *
   * @eurth/style has no part for this, so it is Wiki's own, made of the suite's tokens. It
   * sticks at --eu-sticky-top, never at 0, so the name line doesn't cover it.
   */
  import { faChevronDown, faChevronLeft, faChevronRight, faChevronUp, faMagnifyingGlass, type IconDefinition } from '@fortawesome/free-solid-svg-icons';
  import { calm, shortcutsOn } from '@eurth/style';
  import Icon from '@eurth/style/components/Icon.svelte';
  import { tick } from 'svelte';

  export interface NavSection {
    id: string;
    label: string;
    icon: IconDefinition;
    /** The colour of its icon, and of the line under it when it is the current one. */
    color?: string;
    /** Its number, where the sections are steps. */
    step?: number;
    /** Only on a narrow screen: the result, which stands beside the form on a wide one. */
    narrow?: boolean;
  }

  let {
    sections,
    onjump,
    height = $bindable(0),
    until = '',
    hitCounts = {},
    hitCount = 0,
    hit = 0,
    onsearch,
    onstep,
  }: {
    sections: NavSection[];
    /** Called before the page moves to a section, so the tool can open it. */
    onjump?: (id: string) => void;
    /** The bar's height in pixels, for whatever is pinned under it. */
    height?: number;
    /** What the bar belongs to, as a selector: once that has scrolled away, so does the bar. */
    until?: string;
    /** Search matches per section. */
    hitCounts?: Record<string, number>;
    hitCount?: number;
    /** Which match the visitor is on, from 0. */
    hit?: number;
    onsearch?: (query: string) => void;
    onstep?: (direction: 1 | -1) => void;
  } = $props();

  let bar: HTMLElement;
  let list: HTMLUListElement;
  let current = $state('');
  let more = $state({ left: false, right: false });
  let query = $state('');
  let timer: ReturnType<typeof setTimeout> | undefined;
  // How far the bar has been carried off with the end of the tool: 0 while the tool is in view.
  let away = $state(0);

  // The sections that have a link just now: on a wide screen the result stands beside the form
  // and has none.
  function shown(): NavSection[] {
    const wide = !matchMedia('(max-width: 900px)').matches;
    return sections.filter((section) => !(section.narrow && wide) && (document.getElementById(section.id)?.getClientRects().length ?? 0) > 0);
  }

  // Where you are, as Governmint reckons it: the last section whose top has passed a line a
  // little under the bar, and the first one until then, so one link is always marked.
  function locate() {
    const top = bar.getBoundingClientRect().top - away;
    const line = top + bar.offsetHeight + 64;
    const all = shown();
    let found = all[0]?.id ?? '';
    for (const section of all) {
      if (document.getElementById(section.id)!.getBoundingClientRect().top <= line) found = section.id;
    }
    current = found;

    // The bar belongs to the tool: when the tool's end comes up to it, the bar leaves with it.
    const end = until ? document.querySelector(until) : null;
    away = end ? Math.min(0, Math.round(end.getBoundingClientRect().bottom - top - bar.offsetHeight)) : 0;
  }

  function measure() {
    more = { left: list.scrollLeft > 2, right: list.scrollLeft + list.clientWidth < list.scrollWidth - 2 };
    height = bar.offsetHeight;
  }

  $effect(() => {
    locate();
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    observer.observe(bar);
    addEventListener('scroll', locate, { passive: true });
    addEventListener('resize', locate);
    return () => {
      observer.disconnect();
      removeEventListener('scroll', locate);
      removeEventListener('resize', locate);
    };
  });

  // The row follows the page: as you move down, it slides sideways to keep the current section's
  // link in view. Only the row scrolls (scrollIntoView would move the page too). The link's place
  // is measured on the screen, because each list item is its own offset parent here.
  $effect(() => {
    const link = current ? list.querySelector<HTMLElement>(`[href="#${current}"]`) : null;
    if (!link) return;
    const left = link.getBoundingClientRect().left - list.getBoundingClientRect().left + list.scrollLeft;
    if (left < list.scrollLeft || left + link.offsetWidth > list.scrollLeft + list.clientWidth) list.scrollTo({ left: left - 16, behavior: calm() ? 'auto' : 'smooth' });
  });

  const slide = (direction: 1 | -1) => list.scrollBy({ left: direction * list.clientWidth * 0.7, behavior: calm() ? 'auto' : 'smooth' });

  // The link works without script. With it, the section opens first, and the keyboard lands in it.
  async function go(id: string, focus = true) {
    onjump?.(id);
    await tick();
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' });
    if (focus) el.querySelector<HTMLElement>('button, input, select, a[href]')?.focus({ preventScroll: true });
  }

  function jump(event: MouseEvent, id: string) {
    event.preventDefault();
    void go(id);
  }

  // Governmint's single keys: / for the search, [ and ] for the section before and after. They
  // stay quiet while you type, while a window is open, and when About has them switched off.
  function shortcuts(event: KeyboardEvent) {
    const target = event.target as HTMLElement | null;
    const typing = !!target?.closest('input, textarea, select, [contenteditable]');
    if (typing || event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]') || !shortcutsOn()) return;
    if (event.key === '/' && onsearch) {
      event.preventDefault();
      document.getElementById('field-search')?.focus();
    } else if (event.key === '[' || event.key === ']') {
      const all = shown();
      const at = all.findIndex((section) => section.id === current);
      const next = all[Math.max(0, Math.min(all.length - 1, at + (event.key === ']' ? 1 : -1)))];
      if (next) void go(next.id, false);
    }
  }

  // The search waits for a pause in the typing, as Governmint's does.
  function search() {
    clearTimeout(timer);
    timer = setTimeout(() => onsearch?.(query.trim()), 250);
  }

  function clear() {
    query = '';
    clearTimeout(timer);
    onsearch?.('');
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    clearTimeout(timer);
    if (!hitCount) onsearch?.(query.trim());
    else onstep?.(1);
  }

  function keys(event: KeyboardEvent) {
    if (event.key === 'Escape' && query) {
      event.preventDefault();
      clear();
    } else if (event.key === 'Enter' && event.shiftKey) {
      event.preventDefault();
      onstep?.(-1);
    }
  }
</script>

<svelte:window onkeydown={shortcuts} />

<nav class="bar" class:gone={away < -height} aria-label="Sections of the form" bind:this={bar} style:transform={away ? `translateY(${away}px)` : undefined}>
  <div class="inner">
    {#if onsearch}
      <form class="search" role="search" onsubmit={submit}>
        <label class="eu-visually-hidden" for="field-search">Search the fields</label>
        <Icon icon={faMagnifyingGlass} />
        <input id="field-search" type="search" maxlength="60" autocomplete="off" spellcheck="false" placeholder="Search fields" bind:value={query} oninput={search} onkeydown={keys} />
        {#if query.trim()}
          <span class="found" aria-live="polite">{hitCount ? `${hit + 1} of ${hitCount}` : 'No matches'}</span>
          <button class="step" type="button" aria-label="Previous match" disabled={!hitCount} onclick={() => onstep?.(-1)}><Icon icon={faChevronUp} /></button>
          <button class="step" type="submit" aria-label="Next match" disabled={!hitCount}><Icon icon={faChevronDown} /></button>
        {/if}
      </form>
    {/if}
    <div class="chips">
      {#if more.left}
        <button type="button" class="slide" aria-label="Show earlier sections" onclick={() => slide(-1)}><Icon icon={faChevronLeft} /></button>
      {/if}
      <ul bind:this={list} onscroll={measure}>
        {#each sections as section (section.id)}
          <li class:narrow={section.narrow}>
            <a href="#{section.id}" aria-current={current === section.id ? 'location' : undefined} style:--swatch={section.color} onclick={(event) => jump(event, section.id)}>
              <span class="mark"><Icon icon={section.icon} /></span>
              {#if section.step}<span class="eu-visually-hidden">Step {section.step}:</span>{/if}
              <span class="label" data-label={section.label}>{section.label}</span>
              {#if hitCounts[section.id]}
                <span class="hits"><span class="eu-visually-hidden">, </span>{hitCounts[section.id]}<span class="eu-visually-hidden"> {hitCounts[section.id] === 1 ? 'match' : 'matches'}</span></span>
              {/if}
            </a>
          </li>
        {/each}
      </ul>
      {#if more.right}
        <button type="button" class="slide" aria-label="Show more sections" onclick={() => slide(1)}><Icon icon={faChevronRight} /></button>
      {/if}
    </div>
  </div>
</nav>

<style>
  /*
   * A band the colour of the name line above it, under which it is pinned (the suite sets
   * --eu-sticky-top; 0 without it). The bar itself stays in the page's column, so its ends line
   * up with the name above and the form below; its ground and its lower edge run on to both
   * sides of the screen. They are drawn as a spread around the box, cut off above and below,
   * because a spread, unlike an element that wide, can never make the page scroll sideways.
   */
  .bar {
    position: sticky;
    top: var(--eu-sticky-top, 0px);
    z-index: 5;
    /* The row scrolls inside the bar: the bar itself never grows wider than the page. */
    min-width: 0;
    max-width: 100%;
    background: var(--surface);
    box-shadow: 0 0 0 100vmax var(--surface);
    clip-path: inset(0 -100vmax);
  }

  .bar::after {
    content: '';
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    height: 1px;
    background: var(--line);
    box-shadow: 0 0 0 100vmax var(--line);
    clip-path: inset(0 -100vmax);
    pointer-events: none;
  }

  /* Past the end of the tool the bar is carried up behind the name line, then taken away. */
  .gone {
    visibility: hidden;
  }

  .inner {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-width: 0;
    padding: var(--space-1) 0;
  }

  /* The search box: one frame around the glass, the words, the count and the two steps. */
  .search {
    display: flex;
    flex: none;
    align-items: center;
    gap: var(--space-2);
    padding-left: var(--space-3);
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-md);
    background: var(--surface);
    color: var(--ink-muted);
  }

  .search input {
    width: calc(4 * var(--size-target));
    min-width: 0;
    min-height: var(--size-target);
    margin-right: var(--space-3);
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--ink);
    font: var(--type-body-sm);
  }

  .search input::placeholder {
    color: var(--ink-muted);
    opacity: 1;
  }

  /* The frame shows where the keyboard is, so the words inside need no ring of their own. */
  .search input:focus-visible {
    outline: none;
  }

  .search:focus-within {
    outline: var(--size-ring) solid var(--focus-ring);
    outline-offset: var(--size-ring);
  }

  .search:has(.found) input {
    margin-right: 0;
  }

  .found {
    color: var(--ink);
    font: var(--type-data);
    white-space: nowrap;
  }

  .step,
  .slide {
    display: inline-grid;
    flex: none;
    place-items: center;
    width: var(--size-target);
    height: var(--size-target);
    padding: 0;
    border: 0;
    border-radius: var(--radius-md);
    background: transparent;
    color: var(--ink);
    cursor: pointer;
  }

  .step {
    margin-left: calc(-1 * var(--space-2));
  }

  .step:hover:not(:disabled),
  .slide:hover {
    background: var(--hover);
  }

  .step:disabled {
    color: var(--ink-muted);
    cursor: default;
  }

  .chips {
    display: flex;
    flex: 1;
    align-items: center;
    min-width: 0;
  }

  ul {
    display: flex;
    flex: 1;
    gap: var(--space-1);
    min-width: 0;
    margin: 0;
    /* Room for the keyboard's ring around a link: a row that scrolls cuts off what sticks out. */
    padding: var(--space-1);
    list-style: none;
    overflow-x: auto;
    scrollbar-width: none;
  }

  /* Each link keeps its own width (the row scrolls), and holds the words kept for screen
     readers: left to the page, they would lie outside the row and widen a phone's screen. */
  li {
    position: relative;
    flex: none;
  }

  /* A link, flat and square as Governmint's are: no frame, no rounding, nothing that lifts. */
  a {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    min-height: var(--size-target);
    padding: 0 var(--space-3);
    border-bottom: var(--space-1) solid transparent;
    color: var(--ink);
    font: var(--type-body-sm);
    text-decoration: none;
    white-space: nowrap;
    transition:
      background-color 0.15s,
      border-color 0.25s;
  }

  a:hover {
    background: var(--hover);
  }

  /* Where you are: bold, and underlined in the section's colour, so it never rests on colour alone. */
  a[aria-current] {
    border-bottom-color: var(--swatch, var(--accent-fill));
    font-weight: 700;
  }

  /* Each label keeps room for its bold self (an unseen bold copy sets the width), so the row
     doesn't shift as the current one turns bold. */
  .label {
    display: inline-grid;
  }

  .label::after {
    content: attr(data-label) / '';
    height: 0;
    visibility: hidden;
    font-weight: 700;
    user-select: none;
    pointer-events: none;
  }

  .label,
  .label::after {
    grid-area: 1 / 1;
  }

  .mark {
    display: inline-flex;
    flex: none;
    color: var(--swatch, currentColor);
  }

  /* As on Governmint, a section's icon gives a little nudge under the pointer. */
  @media (prefers-reduced-motion: no-preference) {
    .mark {
      transition: transform 0.2s cubic-bezier(0.3, 1.6, 0.6, 1);
    }

    a:hover .mark {
      transform: translateY(-2px) rotate(-8deg);
    }
  }

  /* How many search matches a section holds. */
  .hits {
    min-width: var(--space-5);
    padding: 0 var(--space-1);
    border-radius: var(--radius-full);
    background: var(--highlight);
    color: var(--on-highlight);
    font: var(--type-note);
    font-weight: 700;
    text-align: center;
  }

  .narrow {
    display: none;
  }

  /* Without script nothing can search, so the box isn't there. */
  @media (scripting: none) {
    .search {
      display: none;
    }
  }

  @media (max-width: 900px) {
    .narrow {
      display: block;
    }

    /* The search takes a row of its own, and the sections the row under it. */
    .inner {
      flex-wrap: wrap;
      gap: 0;
    }

    .search {
      flex: 1 1 100%;
      margin-top: var(--space-1);
    }

    .search input {
      flex: 1;
      width: auto;
    }

    .chips {
      flex: 1 1 100%;
    }
  }
</style>
