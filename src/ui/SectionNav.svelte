<script lang="ts">
  /*
   * The section bar: one link per section of the form, in a row that stays under the pinned
   * name line while the form scrolls, as Governmint has it. The section you are in is marked
   * (bold, underlined, aria-current), and the row scrolls sideways where it doesn't fit, with
   * an arrow on the side that holds more.
   *
   * @eurth/style has no part for this yet, so it is Wiki's own, made of the suite's buttons
   * and tokens. It sticks at --eu-sticky-top, never at 0, so the name line doesn't cover it.
   */
  import { faChevronLeft, faChevronRight, type IconDefinition } from '@fortawesome/free-solid-svg-icons';
  import { calm } from '@eurth/style';
  import Icon from '@eurth/style/components/Icon.svelte';
  import { tick } from 'svelte';

  export interface NavSection {
    id: string;
    label: string;
    icon: IconDefinition;
    /** Its number, where the sections are steps. */
    step?: number;
    /** Only on a narrow screen: the result, which stands beside the form on a wide one. */
    narrow?: boolean;
  }

  let {
    sections,
    onjump,
    height = $bindable(0),
  }: {
    sections: NavSection[];
    /** Called before the page moves to a section, so the tool can open it. */
    onjump?: (id: string) => void;
    /** The bar's height in pixels, for whatever is pinned under it. */
    height?: number;
  } = $props();

  let bar: HTMLElement;
  let list: HTMLUListElement;
  let current = $state('');
  let more = $state({ left: false, right: false });

  // Where you are: the last section whose top has come into the upper quarter of the screen
  // under the bar. A jump stops a little short of the bar, so the line can't be the bar itself.
  function locate() {
    const line = bar.getBoundingClientRect().bottom + innerHeight / 4;
    // On a wide screen the result stands beside the form and has no link here.
    const wide = !matchMedia('(max-width: 900px)').matches;
    let found = '';
    for (const section of sections) {
      const el = document.getElementById(section.id);
      if (!el || el.getClientRects().length === 0 || (section.narrow && wide)) continue;
      if (el.getBoundingClientRect().top <= line) found = section.id;
    }
    current = found;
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

  // Keep the current section's link in view. Only the row scrolls: scrollIntoView would move the page too.
  $effect(() => {
    const link = current ? list.querySelector<HTMLElement>(`[href="#${current}"]`) : null;
    if (!link) return;
    const left = link.offsetLeft - list.offsetLeft;
    if (left < list.scrollLeft || left + link.offsetWidth > list.scrollLeft + list.clientWidth) list.scrollTo({ left: left - 16, behavior: calm() ? 'auto' : 'smooth' });
  });

  const slide = (direction: 1 | -1) => list.scrollBy({ left: direction * list.clientWidth * 0.7, behavior: calm() ? 'auto' : 'smooth' });

  // The link works without script. With it, the section opens first, and the keyboard lands in it.
  async function jump(event: MouseEvent, id: string) {
    event.preventDefault();
    onjump?.(id);
    await tick();
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' });
    el.querySelector<HTMLElement>('button, input, select, a[href]')?.focus({ preventScroll: true });
  }
</script>

<nav class="bar" aria-label="Sections of the form" bind:this={bar}>
  {#if more.left}
    <button type="button" class="eu-btn eu-btn--icon slide" aria-label="Show earlier sections" onclick={() => slide(-1)}><Icon icon={faChevronLeft} /></button>
  {/if}
  <ul bind:this={list} onscroll={measure}>
    {#each sections as section (section.id)}
      <li class:narrow={section.narrow}>
        <a class="eu-btn eu-btn--quiet" href="#{section.id}" aria-current={current === section.id ? 'location' : undefined} onclick={(event) => jump(event, section.id)}>
          <span class="mark"><Icon icon={section.icon} /></span>
          {#if section.step}<span class="eu-visually-hidden">Step {section.step}:</span>{/if}
          {section.label}
        </a>
      </li>
    {/each}
  </ul>
  {#if more.right}
    <button type="button" class="eu-btn eu-btn--icon slide" aria-label="Show more sections" onclick={() => slide(1)}><Icon icon={faChevronRight} /></button>
  {/if}
</nav>

<style>
  /* Under the suite's pinned name line, which sets --eu-sticky-top (0 without it). */
  .bar {
    position: sticky;
    top: var(--eu-sticky-top, 0px);
    z-index: 5;
    display: flex;
    align-items: center;
    gap: var(--space-1);
    /* The row scrolls inside the bar: the bar itself never grows wider than the page. */
    min-width: 0;
    max-width: 100%;
    border-bottom: 1px solid var(--line-strong);
    background: var(--surface);
  }

  ul {
    display: flex;
    flex: 1;
    gap: var(--space-1);
    min-width: 0;
    margin: 0;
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

  a {
    padding: 0 var(--space-3);
    white-space: nowrap;
  }

  .mark {
    display: inline-flex;
    flex: none;
    color: var(--accent-text);
  }

  /* Where you are: bold and underlined, so it never rests on colour alone. */
  a[aria-current] {
    box-shadow: inset 0 calc(-1 * var(--space-1)) 0 var(--accent-text);
    font-weight: 700;
  }

  .slide {
    flex: none;
    background: var(--surface-raised);
  }

  .narrow {
    display: none;
  }

  @media (max-width: 900px) {
    .narrow {
      display: block;
    }
  }
</style>
