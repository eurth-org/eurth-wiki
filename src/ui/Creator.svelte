<script lang="ts">
  /*
   * The creator: the form in numbered sections on one side, and on the other the infobox as
   * the wiki will draw it. The form follows docs/sandbox-7.wiki through src/wiki/fields.ts.
   *   - the layout is the suite's (MakerLayout, Section, SaveShareCard, ExportCard), with one
   *     part of Wiki's own: the section bar (SectionNav.svelte), which the suite has no part
   *     for yet. It follows Governmint's: a band straight under the name line, with a search
   *     that finds a field by a few letters;
   *   - the state lives in the link (?d=…), read safely on arrival and kept in step after;
   *   - nothing is stored: "save" is a link, the copied wikitext or the nation's profile file;
   *   - a loaded profile fills in what it knows, and its flag and arms are only ever shown
   *     through an <img>;
   *   - only tokens and eu- classes. The preview is a frame in the light theme
   *     (data-theme="light"), which is what makes it look like a wiki in either theme.
   * The signature touch: the preview builds itself row by row as fields fill in.
   */
  import { faMarkdown, faWikipediaW } from '@fortawesome/free-brands-svg-icons';
  import {
    faAnglesDown,
    faAnglesUp,
    faCheck,
    faChevronDown,
    faChevronUp,
    faCopy,
    faEye,
    faFileLines,
    faRotateLeft,
    faWandMagicSparkles,
  } from '@fortawesome/free-solid-svg-icons';
  import { svgDataUrl, type EurthProfile } from '@eurth/profile';
  import ProfileButtons from '@eurth/profile/ProfileButtons.svelte';
  import { calm, copyText, download, fileSlug, stateFromLocation, stateLink, stateToLocation, svgToPicture, toast } from '@eurth/style';
  import Downloads, { type DownloadItem } from '@eurth/style/components/Downloads.svelte';
  import ExportCard from '@eurth/style/components/ExportCard.svelte';
  import type { ExportFormat } from '@eurth/style/components/ExportPanel.svelte';
  import Icon from '@eurth/style/components/Icon.svelte';
  import MakerLayout from '@eurth/style/components/MakerLayout.svelte';
  import RandomButton from '@eurth/style/components/RandomButton.svelte';
  import SaveShareCard from '@eurth/style/components/SaveShareCard.svelte';
  import Section from '@eurth/style/components/Section.svelte';
  import { onMount, tick } from 'svelte';
  import { FIELD, GROUPS, fieldsOf, type Field, type GroupId } from '../wiki/fields';
  import { GROUP_ICONS, GROUP_SWATCHES, swatchColor } from '../wiki/icons';
  import { autos, describe, infoboxWikitext, nameOf, preview } from '../wiki/infobox';
  import { markdown } from '../wiki/markdown';
  import { LINK_VERSION, clean, compact, defaults, isEmpty, parseNumber, type Country } from '../wiki/model';
  import { TARGETS, pageSkeleton, type Target } from '../wiki/page';
  import { fromProfile, pictures, toProfile } from '../wiki/profile';
  import { random } from '../wiki/random';
  import { searchFields } from '../wiki/search';
  import SectionNav, { type NavSection } from './SectionNav.svelte';

  // Passed in by the page: browser code never imports eurth.config.mjs (see the note there).
  let { siteName, siteUrl, sample }: { siteName: string; siteUrl: string; sample: Record<string, string> } = $props();

  /** Each section's icon: the same one in its heading, in the section bar and in the guide. */
  const ICONS = GROUP_ICONS;
  const PAGE = 'page';
  const RESULT = 'result';
  const sections: NavSection[] = [
    ...GROUPS.map((group, g) => ({ id: group.id, label: group.label, icon: ICONS[group.id], color: swatchColor(GROUP_SWATCHES[group.id]), step: g + 1 })),
    { id: PAGE, label: 'The page', icon: faFileLines, color: swatchColor(GROUP_SWATCHES.page), step: GROUPS.length + 1 },
    { id: RESULT, label: 'Result', icon: faEye, narrow: true },
  ];

  let country = $state<Country>({ ...defaults });
  let profile = $state.raw<EurthProfile | null>(null);
  let target = $state<Target>('sandbox');
  let blanks = $state(false);
  let navbox = $state('');
  let ready = $state(false);
  let copied = $state<string | null>(null);
  // Which sections show their fields, and which their rarer ones. The first three start open.
  let open = $state<Record<string, boolean>>(Object.fromEntries(GROUPS.map((group, g) => [group.id, g < 3])));
  let moreOpen = $state<Record<string, boolean>>({});
  let navHeight = $state(0);
  // The field the visitor is in: its row in the preview is brought into view and marked.
  let active = $state('');
  let wikibox: HTMLElement | undefined = $state();
  // The search in the section bar works like find-in-page: every match is marked while the box
  // has words in it, the best one first, and Enter steps through them.
  let hits = $state<string[]>([]);
  let hit = $state(0);
  const hitCounts = $derived(Object.fromEntries(GROUPS.map((group) => [group.id, hits.filter((param) => FIELD[param]?.group === group.id).length])));

  const box = $derived(preview(country));
  const filledIn = $derived(autos(country));
  const infobox = $derived(infoboxWikitext(country, { blanks }));
  const page = $derived(pageSkeleton(country, { target, blanks, navbox }));
  const description = $derived(describe(country));
  const name = $derived(nameOf(country));
  const images = $derived(pictures(profile));
  const flag = $derived(svgDataUrl(images.flag));
  const arms = $derived(svgDataUrl(images.arms));
  // Before the page has loaded there is no address to read: the site's own, then.
  const link = $derived(stateLink(compact(country), { version: LINK_VERSION, base: ready ? location.href : `${siteUrl}/` }));
  const saved = $derived(toProfile(profile, country, siteUrl));
  const filled = $derived(Object.fromEntries(GROUPS.map((g) => [g.id, fieldsOf(g.id).filter((f) => (country[f.param] ?? '').trim()).length])) as Record<GroupId, number>);
  // Random and Start again only ask, or warn, when there is something to lose.
  const changed = $derived(!isEmpty(country) || !!profile);
  const allOpen = $derived(GROUPS.every((group) => open[group.id]));
  const file = $derived(fileSlug(name, 'country'));

  // The result as text, for the Export card: Markdown first (the forum takes it), then the wikitext.
  const formats: ExportFormat[] = $derived([
    { id: 'markdown', label: 'Markdown', icon: faMarkdown, extension: 'md', type: 'text/markdown', help: 'For a post on the Eurth forum: the country in a sentence or two, and the infobox as a table.', make: () => markdown(country, link) },
    { id: 'infobox', label: 'Infobox', icon: faWikipediaW, extension: 'txt', type: 'text/plain', help: 'Wikitext for IIWiki: the infobox alone, to paste at the top of a page you already have.', make: () => infobox },
    {
      id: 'page',
      label: 'Whole page',
      icon: faWikipediaW,
      extension: 'txt',
      type: 'text/plain',
      help: target === 'sandbox' ? 'Wikitext for IIWiki: infobox, opening and every heading, for your sandbox. Section 9 switches it to the live page.' : 'Wikitext for IIWiki: infobox, opening, every heading, the navboxes and the category, for the live page.',
      make: () => page,
    },
  ]);

  // A picture from the profile, saved under the name the infobox asks for: as it is when that
  // name ends in .svg, drawn as a PNG otherwise.
  async function save(svg: string, as: string) {
    if (/\.svg$/i.test(as)) return download(svg, as, 'image/svg+xml');
    const found = /viewBox="\s*[\d.-]+[\s,]+[\d.-]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*"/.exec(svg);
    const ratio = found ? Number(found[2]) / Number(found[1]) : 2 / 3;
    download(await svgToPicture(svg, { width: 1200, height: Math.max(1, Math.round(1200 * (Number.isFinite(ratio) && ratio > 0 ? ratio : 2 / 3))) }), as.replace(/\.[a-z0-9]+$/i, '.png'));
  }
  const pictureDownloads: DownloadItem[] = $derived([
    ...(images.flag && box.flagFile ? [{ label: 'Flag', save: () => save(images.flag, box.flagFile) }] : []),
    ...(images.arms && box.armsFile ? [{ label: 'Arms', save: () => save(images.arms, box.armsFile) }] : []),
  ]);

  onMount(() => {
    // A link is someone else's input: decodeState never throws, and clean() checks every value.
    const arrived = stateFromLocation();
    // The guide, the glossary and the examples link straight to a section (#politics), to a
    // field (#f-capital) or to the dice (#random). Read it now: the address loses it below.
    const hash = decodeURIComponent(location.hash.slice(1));
    if (arrived) country = clean(arrived.value);
    else if (hash === 'random') roll();
    ready = true;
    if (hash && hash !== 'random') void arrive(hash);
    // The same links, followed while the creator is already open. The dice never roll over work.
    const follow = () => {
      const next = decodeURIComponent(location.hash.slice(1));
      if (next === 'random') {
        if (!changed) roll();
      } else if (next) void arrive(next);
    };
    addEventListener('hashchange', follow);
    return () => removeEventListener('hashchange', follow);
  });

  // Open the section a link asked for, and the rarer fields if the field is one of them; then
  // go there, with the cursor in the field.
  async function arrive(hash: string) {
    const field = hash.startsWith('f-') ? FIELD[hash.slice(2)] : undefined;
    const id = field ? field.group : hash;
    if (!sections.some((section) => section.id === id)) return;
    if (id in open) open[id] = true;
    if (field?.more) moreOpen[id] = true;
    await tick();
    const place = field ? document.querySelector<HTMLElement>(`[data-param="${field.param}"]`) : document.getElementById(id);
    place?.scrollIntoView({ block: field ? 'center' : 'start' });
    if (field) place?.focus({ preventScroll: true });
  }

  // The address bar follows the form, so the link can be copied from there too.
  $effect(() => {
    const state = compact(country);
    if (ready) stateToLocation(state, { version: LINK_VERSION });
  });

  // This tool's own easter egg: a country with nobody in it.
  let quiet = false;
  $effect(() => {
    const empty = parseNumber(country.population_estimate ?? '') === 0;
    if (ready && empty && !quiet) toast('Nobody home. The infobox says so.');
    quiet = empty;
  });

  // The row of the field being filled in stays in view. Only the preview scrolls, never the page.
  $effect(() => {
    void box;
    const param = active;
    if (!param || !wikibox) return;
    void tick().then(() => {
      const row = wikibox?.querySelector<HTMLElement>(`[data-row="${param}"]`);
      if (!row || !wikibox) return;
      const top = row.getBoundingClientRect().top - wikibox.getBoundingClientRect().top + wikibox.scrollTop;
      if (top < wikibox.scrollTop || top + row.offsetHeight > wikibox.scrollTop + wikibox.clientHeight) wikibox.scrollTo({ top: Math.max(0, top - wikibox.clientHeight / 2) });
    });
  });

  function startAgain() {
    country = { ...defaults };
    profile = null;
    navbox = '';
    active = '';
    toast('A blank page. The best kind and the worst kind.');
  }

  function showExample() {
    country = clean(sample);
    profile = null;
    toast('Meet Teland. Change anything you like.');
  }

  function roll() {
    country = random();
    profile = null;
    toast(`Meet ${nameOf(country)}. Nobody has heard of it yet.`);
  }

  function loaded(next: EurthProfile) {
    profile = next;
    // Read what the other tools wrote; never change their sections.
    const got = fromProfile(next, siteUrl);
    country = got.country;
    const count = got.used.length;
    toast(`${next.meta.nation || 'Your nation'} is loaded${count ? `: ${count} ${count === 1 ? 'section' : 'sections'} filled in` : ''}.`);
  }

  async function copy(what: string, text: string, said: string) {
    const ok = await copyText(text);
    toast(ok ? said : "That didn't copy. Your browser may not allow it here.");
    if (!ok) return;
    copied = what;
    setTimeout(() => (copied = null), 2000);
  }

  const pageSaid = $derived(target === 'sandbox' ? 'Page copied, ready for your sandbox.' : 'Page copied, navbox and category included.');

  function showAll(show: boolean) {
    for (const group of GROUPS) open[group.id] = show;
  }

  function search(query: string) {
    hits = searchFields(query).map((found) => found.param);
    hit = 0;
    void showHit();
  }

  function step(direction: 1 | -1) {
    if (!hits.length) return;
    hit = (hit + direction + hits.length) % hits.length;
    void showHit();
  }

  // Open the match's section (and its rarer fields, if it is one of them) and bring it to the
  // middle of the screen. The keyboard stays in the search box, to type on or step further.
  async function showHit() {
    const field = FIELD[hits[hit] ?? ''];
    if (!field) return;
    open[field.group] = true;
    if (field.more) moreOpen[field.group] = true;
    await tick();
    document.querySelector<HTMLElement>(`[data-param="${field.param}"]`)?.closest('label')?.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' });
  }

  // The section bar opens a section before the page moves to it.
  function jump(id: string) {
    if (id in open) open[id] = true;
  }

  // The rows arrive one after another; the delay is capped so a full infobox still lands in under half a second.
  const delay = (index: number): string => `${Math.min(index * 20, 280)}ms`;
</script>

{#snippet control(f: Field)}
  <label class="eu-field" class:matched={hits.includes(f.param)} class:current={hits[hit] === f.param}>
    <span class="eu-label"><span class="name">{f.label}</span></span>
    {#if f.kind === 'choice'}
      <select class="eu-select" bind:value={country[f.param]} aria-describedby="help-{f.param}" data-param={f.param}>
        {#each f.choices ?? [] as choice (choice.value)}
          <option value={choice.value}>{choice.label}</option>
        {/each}
      </select>
    {:else}
      <input
        class="eu-input"
        class:eu-input--data={f.kind === 'number'}
        bind:value={country[f.param]}
        maxlength={f.max}
        inputmode={f.kind === 'number' ? 'decimal' : undefined}
        autocomplete="off"
        placeholder={filledIn[f.param] ?? f.placeholder}
        aria-describedby="help-{f.param}"
        data-param={f.param}
      />
    {/if}
    <span class="eu-help" id="help-{f.param}">{f.help}</span>
  </label>
{/snippet}

<div class="creator" style:--wiki-nav="{navHeight}px">
  <SectionNav {sections} onjump={jump} bind:height={navHeight} until=".creator > .eu-maker" {hitCounts} hitCount={hits.length} {hit} onsearch={search} onstep={step} />

  <MakerLayout pin settingsFirst resultWidth={1} resultLabel="Your infobox">
    {#snippet toolbar()}
      <RandomButton onrandom={roll} guard={changed} what="country" tip="A random country, invented on the spot" />
      <button type="button" class="eu-btn" data-click="tumble" onclick={showExample}><Icon icon={faWandMagicSparkles} /> Show an example</button>
      <button type="button" class={['eu-btn', changed && 'eu-btn--risky']} data-click="spin" data-tip={changed ? 'Clears the whole form' : undefined} onclick={startAgain}>
        <Icon icon={faRotateLeft} /> Start again
      </button>
      <button type="button" class="eu-btn" onclick={() => showAll(!allOpen)}>
        <Icon icon={allOpen ? faAnglesUp : faAnglesDown} />
        {allOpen ? 'Close every section' : 'Open every section'}
      </button>
    {/snippet}

    {#snippet settings()}
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <form
        class="sections"
        onsubmit={(e) => e.preventDefault()}
        onfocusin={(e) => (active = (e.target as HTMLElement).dataset?.param ?? active)}
      >
        {#each GROUPS as group, g (group.id)}
          {@const all = fieldsOf(group.id)}
          {@const more = all.filter((f) => f.more)}
          <Section id={group.id} title={group.label} icon={ICONS[group.id]} step={g + 1} help={group.help} class="wiki-section tint-{GROUP_SWATCHES[group.id]}">
            {#snippet heading()}
              <button type="button" class="eu-btn toggle" aria-expanded={open[group.id]} aria-controls="fields-{group.id}" onclick={() => (open[group.id] = !open[group.id])}>
                <span class="eu-data">{filled[group.id]} of {all.length} filled in</span>
                {open[group.id] ? 'Hide fields' : 'Show fields'}
                <Icon icon={open[group.id] ? faChevronUp : faChevronDown} />
              </button>
            {/snippet}
            <div class="eu-stack" id="fields-{group.id}" hidden={!open[group.id]}>
              <div class="fields">
                {#each all.filter((f) => !f.more) as f (f.param)}
                  {@render control(f)}
                {/each}
              </div>
              {#if more.length}
                <button type="button" class="eu-btn toggle-more" aria-expanded={!!moreOpen[group.id]} aria-controls="more-{group.id}" onclick={() => (moreOpen[group.id] = !moreOpen[group.id])}>
                  <Icon icon={moreOpen[group.id] ? faChevronUp : faChevronDown} />
                  {moreOpen[group.id] ? 'Hide' : 'Show'}
                  {more.length} more {more.length === 1 ? 'field' : 'fields'} that few pages need
                </button>
                <div class="fields" id="more-{group.id}" hidden={!moreOpen[group.id]}>
                  {#each more as f (f.param)}
                    {@render control(f)}
                  {/each}
                </div>
              {/if}
            </div>
          </Section>
        {/each}

        <Section id={PAGE} title="The page" icon={faFileLines} step={GROUPS.length + 1} help="Where the wikitext is going, and how much of the template it keeps." class="wiki-section tint-{GROUP_SWATCHES.page}">
          <fieldset class="eu-options">
            <legend class="eu-label">The page is</legend>
            <div class="eu-row">
              {#each TARGETS as t (t.id)}
                <label class="eu-pill"><input type="radio" name="target" value={t.id} bind:group={target} /><span class="eu-check"><Icon icon={faCheck} /></span> {t.label}</label>
              {/each}
            </div>
            <p class="eu-help">{TARGETS.find((t) => t.id === target)?.help}</p>
          </fieldset>

          {#if target === 'live'}
            <label class="eu-field">
              <span class="eu-label">Your nation's own navbox</span>
              <input class="eu-input" bind:value={navbox} maxlength="80" autocomplete="off" placeholder={name ? `${name} topics` : 'Teland topics'} aria-describedby="help-navbox" />
              <span class="eu-help" id="help-navbox">The name of its template, if your nation has one. Left empty, only the Eurth navbox is added.</span>
            </label>
          {/if}

          <fieldset class="eu-options">
            <legend class="eu-label">Empty fields</legend>
            <div class="eu-row">
              <label class="eu-pill"><input type="checkbox" bind:checked={blanks} /><span class="eu-check"><Icon icon={faCheck} /></span> Keep the empty fields</label>
            </div>
            <p class="eu-help">With the empty fields kept, the infobox has every line of the tutorial's template, so you can fill in the rest on the wiki later.</p>
          </fieldset>
        </Section>
      </form>
    {/snippet}

    {#snippet result()}
      <Section id={RESULT} title="Preview" icon={faEye} help="The infobox, as the wiki draws it." class="wiki-section wiki-preview">
        <div class="wikibox" data-theme="light" bind:this={wikibox}>
          {#if box.title}
            <p class="title" data-row="conventional_long_name" class:active={active === 'conventional_long_name'}>{box.title}</p>
            {#each box.top.filter((item) => item.param === 'native_name') as item (item.param)}
              <p class="top" data-row={item.param} class:active={active === item.param}><i>{item.shown}</i></p>
            {/each}
            {#if flag || arms}
              <div class="symbols">
                {#if flag}<img src={flag} alt="Flag of {name}" class="flag" />{/if}
                {#if arms}<img src={arms} alt="Coat of arms of {name}" class="arms" />{/if}
              </div>
            {/if}
            <p class="files">
              {#if flag && arms}
                Flag and arms from your profile
              {:else}
                To upload: {[flag ? '' : box.flagFile, arms ? '' : box.armsFile].filter(Boolean).join(', ')}
              {/if}
            </p>
            {#each box.top.filter((item) => item.param !== 'native_name') as item (item.param)}
              <p class="top" data-row={item.param} class:active={active === item.param}><b>{item.label}:</b> {item.shown}</p>
            {/each}
            {#if box.rows.length}
              <table>
                <tbody>
                  {#each box.rows as row, i (row.param)}
                    <tr class:sub={row.sub} class:active={active === row.param} data-row={row.param} style:--delay={delay(i)}>
                      <th scope="row">{row.label}</th>
                      <td>{row.shown}</td>
                    </tr>
                  {/each}
                </tbody>
              </table>
            {/if}
          {:else}
            <p class="empty">Your infobox builds itself here, row by row, as you fill in the form. Start with the name, or press Random.</p>
          {/if}
        </div>
        <p class="eu-visually-hidden" aria-live="polite">{description}</p>

        <div class="eu-row">
          <button type="button" class="eu-btn eu-btn--primary" data-click="bounce" onclick={() => copy('infobox', infobox, 'Infobox copied. Paste it at the top of your page.')}>
            <Icon icon={copied === 'infobox' ? faCheck : faCopy} />
            {copied === 'infobox' ? 'Copied' : 'Copy infobox'}
          </button>
          <button type="button" class="eu-btn" data-click="bounce" onclick={() => copy('page', page, pageSaid)}>
            <Icon icon={copied === 'page' ? faCheck : faCopy} />
            {copied === 'page' ? 'Copied' : 'Copy whole page'}
          </button>
        </div>
        <p class="eu-help">Both copy wikitext, ready to paste into IIWiki. To read it first, or to keep it as a file, see Export below.</p>
      </Section>
    {/snippet}

    {#snippet after()}
      <SaveShareCard
        url={link}
        title={name ? `${name} on the wiki` : 'A wiki country page'}
        text={`${description} Made with ${siteName}.`}
        description={() => description}
        markdown={() => markdown(country, link)}
        shareHeading={name ? `Share ${name}` : 'Share your country page'}
        said={{ link: 'Link copied: the whole form is in it.' }}
        help="The link holds everything you typed. A profile file fills in what your other Eurth tools already know (names, flag, government, numbers, currency) and carries your nation on to the next one. Nothing is kept in this browser."
      >
        <ProfileButtons profile={saved} onload={loaded} onerror={(errors) => toast(errors[0]?.message ?? "That file isn't a nation profile. Pick one that ends in .eurth.json.")} />
      </SaveShareCard>

      <ExportCard name={file} {formats}>
        {#if pictureDownloads.length}
          <Downloads items={pictureDownloads} label="For the wiki, download the" failed="That picture couldn't be drawn. Try the SVG: end the file name in .svg." />
          <p class="eu-help">The pictures carry the names the infobox asks for{images.flag && box.flagFile ? `, such as “${box.flagFile}”` : ''}. Upload them to the wiki as they are.</p>
        {:else}
          <p class="eu-help">Load a profile that carries a flag or a coat of arms, and they download here under the names the infobox asks for.</p>
        {/if}
      </ExportCard>
    {/snippet}
  </MakerLayout>
</div>

<style>
  /*
   * The creator adds no box of its own to the page: its parts stand in the start page's own
   * column (MakerPage's), which lets the section bar come first, above the page's opening
   * words and straight under the name line, as Governmint's does. The bar is pulled up over
   * the page's top padding (--space-8, or --space-6 on a narrow screen: the suite's .eu-main).
   * Whatever is pinned inside the maker stops under the bar, and a jump to a section lands
   * clear of it. --wiki-nav is the bar's height, measured.
   */
  .creator {
    --wiki-top: var(--eu-sticky-top, 0px);
    display: contents;
  }

  .creator > :global(nav) {
    order: -1;
    margin-top: calc(-1 * var(--space-8));
    margin-bottom: var(--space-4);
  }

  @media (max-width: 720px) {
    .creator > :global(nav) {
      margin-top: calc(-1 * var(--space-6));
    }
  }

  .creator :global(.eu-maker) {
    --eu-sticky-top: calc(var(--wiki-top) + var(--wiki-nav, 0px));
  }

  .creator :global(.wiki-section) {
    scroll-margin-top: var(--wiki-nav, 0px);
  }

  /* Each section's icon in the section's own colour, the same as in the bar (src/wiki/icons.ts). */
  .creator :global(.wiki-section > .eu-card-title > .eu-icon) {
    color: var(--swatch, var(--accent-text));
  }

  .creator :global(.tint-teal) {
    --swatch: var(--cat-teal);
  }

  .creator :global(.tint-sky) {
    --swatch: var(--cat-sky);
  }

  .creator :global(.tint-green) {
    --swatch: var(--cat-green);
  }

  .creator :global(.tint-amber) {
    --swatch: var(--cat-amber);
  }

  .creator :global(.tint-red) {
    --swatch: var(--cat-red);
  }

  .creator :global(.tint-vermilion) {
    --swatch: var(--cat-vermilion);
  }

  .creator :global(.tint-lime) {
    --swatch: var(--cat-lime);
  }

  .creator :global(.tint-grey) {
    --swatch: var(--cat-grey);
  }

  .creator :global(.tint-cerulean) {
    --swatch: var(--cat-cerulean);
  }

  /* A field the search found: its name marked, as a find-in-page marks a word. The one the
     search is on has a frame as well, so it never rests on colour alone. */
  .matched .name {
    background: var(--highlight);
    color: var(--on-highlight);
  }

  .current {
    outline: var(--size-ring) solid var(--focus-ring);
    outline-offset: var(--space-1);
  }

  .sections {
    display: contents;
  }

  /* The control that opens a section: a button that says so, at the end of the heading's line. */
  .toggle {
    margin-left: auto;
  }

  .toggle-more {
    align-self: flex-start;
  }

  .fields {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-4) var(--space-3);
    align-items: start;
  }

  [hidden] {
    display: none;
  }

  /* The infobox, as a wiki draws it: a light, bordered box, whatever the theme around it. */
  .wikibox {
    align-self: center;
    width: 100%;
    max-width: 340px;
    padding: var(--space-2);
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-sm);
    background: var(--surface-raised);
    color: var(--ink);
    font: var(--type-note);
  }

  .wikibox p {
    margin: 0;
  }

  .title {
    padding: var(--space-1) 0 var(--space-2);
    font: var(--type-heading);
    text-align: center;
  }

  .symbols {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-4);
    padding-bottom: var(--space-2);
  }

  .flag {
    width: auto;
    max-width: 55%;
    height: var(--space-16);
    border: 1px solid var(--line);
  }

  .arms {
    width: auto;
    max-width: 30%;
    height: var(--space-16);
  }

  .files,
  .top {
    padding-bottom: var(--space-1);
    text-align: center;
    overflow-wrap: anywhere;
  }

  .files {
    color: var(--ink-muted);
  }

  .empty {
    padding: var(--space-4) var(--space-2);
    color: var(--ink-muted);
    text-align: center;
  }

  table {
    width: 100%;
    border-collapse: collapse;
  }

  th,
  td {
    padding: var(--space-1) 0;
    text-align: left;
    vertical-align: top;
    overflow-wrap: anywhere;
  }

  th {
    width: 45%;
    padding-right: var(--space-2);
    font-weight: 700;
  }

  tr.sub th {
    font-weight: 400;
  }

  /* The row of the field being filled in: marked by a rule at its side as well as its ground. */
  .active {
    background: var(--hover);
    box-shadow: inset var(--size-ring) 0 0 var(--accent-text);
  }

  /* The signature touch: each row slides into place as its field fills in. */
  tr {
    animation: row-in 200ms ease-out both;
    animation-delay: var(--delay, 0ms);
  }

  @keyframes row-in {
    from {
      opacity: 0;
      transform: translateY(calc(-1 * var(--space-2)));
    }
  }

  /* Beside the form the preview is pinned, so it must fit the screen: a long infobox scrolls
     inside its own frame. */
  @media (min-width: 901px) {
    .creator :global(.wiki-preview) {
      max-height: calc(100dvh - var(--eu-sticky-top, 0px) - var(--space-8));
    }

    .wikibox {
      flex: 0 1 auto;
      min-height: calc(4 * var(--size-target));
      overflow-y: auto;
    }
  }

  @media (max-width: 480px) {
    .fields {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
