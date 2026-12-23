<script lang="ts">
  /*
   * A piece of wikitext from the tutorial, written for the name the reader gave the guide
   * (NationName.svelte), with a button to copy it. `part="page"` shows the name of the wiki
   * page the step makes instead, inside a sentence. The words come from the same code the
   * creator uses (src/wiki/setup.ts), so the guide and the tool can't drift apart.
   */
  import { faCheck, faCopy } from '@fortawesome/free-solid-svg-icons';
  import { copyText, toast } from '@eurth/style';
  import Icon from '@eurth/style/components/Icon.svelte';
  import { imageLink } from '../../wiki/page';
  import { steps } from '../../wiki/setup';
  import { asCountry, named } from './nation.svelte';

  type Kind = 'flags' | 'shortcut' | 'flag' | 'category' | 'lists' | 'picture' | 'file';
  let { kind, part = 'wikitext', label = '' }: { kind: Kind; part?: 'wikitext' | 'page'; label?: string } = $props();

  let copied = $state(false);
  const step = $derived(steps(asCountry()).find((s) => s.id === kind));
  const text = $derived(
    kind === 'picture'
      ? imageLink(`${named()} harbour.jpg`, `The harbour of ${named()}'s capital.`)
      : kind === 'file'
        ? `Flag of ${named()}.png`
        : ((part === 'page' ? step?.page : step?.wikitext) ?? ''),
  );

  async function copy() {
    const ok = await copyText(text);
    toast(ok ? 'Copied. Paste it into the wiki.' : "That didn't copy. Your browser may not allow it here.");
    if (!ok) return;
    copied = true;
    setTimeout(() => (copied = false), 2000);
  }
</script>

{#if part === 'page' || kind === 'file'}
  <span class="eu-data">{text}</span>
{:else}
  <div class="snippet">
    <!-- A long line scrolls sideways inside the box, so the keyboard must be able to reach it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre class="eu-data eu-scroll" tabindex="0" aria-label={label}>{text}</pre>
    <button type="button" class="eu-btn" onclick={copy}><Icon icon={copied ? faCheck : faCopy} /> {copied ? 'Copied' : 'Copy'}<span class="eu-visually-hidden">: {label}</span></button>
  </div>
{/if}

<style>
  .snippet {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-2);
  }

  pre {
    width: 100%;
    margin: 0;
    padding: var(--space-3) var(--space-4);
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-md);
    background: var(--surface-raised);
  }
</style>
