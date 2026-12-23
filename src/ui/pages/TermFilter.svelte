<script lang="ts">
  /*
   * A box to find a word in the glossary. The cards are plain HTML drawn at build time; this
   * hides the ones that don't match (by their data-words) and the groups left empty.
   */
  import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
  import Icon from '@eurth/style/components/Icon.svelte';

  let { total }: { total: number } = $props();
  let query = $state('');
  let shown = $state(-1);

  $effect(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const group of document.querySelectorAll<HTMLElement>('[data-termgroup]')) {
      let any = false;
      for (const card of group.querySelectorAll<HTMLElement>('[data-words]')) {
        const match = words.every((word) => (card.dataset.words ?? '').includes(word));
        card.hidden = !match;
        if (match) {
          any = true;
          count += 1;
        }
      }
      group.hidden = !any;
    }
    shown = count;
  });
</script>

<div class="find">
  <label class="eu-field">
    <span class="eu-label"><Icon icon={faMagnifyingGlass} /> Find a word</span>
    <input class="eu-input" type="search" bind:value={query} autocomplete="off" placeholder="infobox, pipe, red…" aria-describedby="find-count" />
  </label>
  <p class="eu-help" id="find-count" aria-live="polite">
    {#if shown === 0}
      No such word here. On the wiki that would be a red link: a page waiting to be written.
    {:else if query.trim()}
      <span class="eu-data">{shown} of {total}</span> words.
    {:else}
      <span class="eu-data">{total}</span> words, in four groups.
    {/if}
  </p>
</div>

<style>
  .find {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    max-width: 28rem;
  }

  .eu-label {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
  }
</style>
