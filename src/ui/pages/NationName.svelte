<script lang="ts">
  /*
   * "Make this guide yours": the reader types their country's name once, and every snippet on
   * the page is written for it (Snippet.svelte reads the same name). Nothing is stored.
   */
  import { faArrowRight, faDice, faPenNib } from '@fortawesome/free-solid-svg-icons';
  import { encodeState, toast } from '@eurth/style';
  import Icon from '@eurth/style/components/Icon.svelte';
  import { LINK_VERSION } from '../../wiki/model';
  import { random } from '../../wiki/random';
  import { EXAMPLE, named, nation } from './nation.svelte';

  const own = $derived(nation.name.trim() !== '');
  const start = $derived(own ? `/?d=${encodeState({ common_name: named() }, LINK_VERSION)}#names` : '/#names');

  function invent() {
    nation.name = random().common_name ?? EXAMPLE;
    toast(`${named()} it is. The snippets below are yours now.`);
  }
</script>

<aside class="eu-card name" aria-labelledby="name-title">
  <h2 class="eu-card-title" id="name-title"><Icon icon={faPenNib} /> Make this guide yours</h2>
  <div class="row">
    <label class="eu-field">
      <span class="eu-label">Your country's name</span>
      <input class="eu-input" bind:value={nation.name} maxlength="80" autocomplete="off" placeholder="Type a name" aria-describedby="name-help" />
    </label>
    <button type="button" class="eu-btn" data-click="tumble" onclick={invent}><Icon icon={faDice} /> Invent one</button>
  </div>
  <p class="eu-help" id="name-help" aria-live="polite">
    {#if own}
      Every snippet on this page is now written for <b>{named()}</b>, ready to copy.
    {:else}
      Type it once and every snippet below is written for your country, ready to copy. Until then they say {EXAMPLE}.
    {/if}
  </p>
  <a class="eu-btn eu-btn--primary" href={start}>{own ? `Start ${named()}'s page` : 'Open the creator'} <Icon icon={faArrowRight} /></a>
</aside>

<style>
  .name {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-3);
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: var(--space-3);
    width: 100%;
  }

  .row .eu-field {
    flex: 1 1 14rem;
  }
</style>
