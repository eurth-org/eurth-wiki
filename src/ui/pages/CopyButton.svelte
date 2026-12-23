<script lang="ts">
  /* A button that copies a piece of text the page already has, and says so. */
  import { faCheck, faCopy } from '@fortawesome/free-solid-svg-icons';
  import { copyText, toast } from '@eurth/style';
  import Icon from '@eurth/style/components/Icon.svelte';

  let { text, label = 'Copy', said = 'Copied.', about = '' }: { text: string; label?: string; said?: string; about?: string } = $props();
  let copied = $state(false);

  async function copy() {
    const ok = await copyText(text);
    toast(ok ? said : "That didn't copy. Your browser may not allow it here.");
    if (!ok) return;
    copied = true;
    setTimeout(() => (copied = false), 2000);
  }
</script>

<button type="button" class="eu-btn" onclick={copy}>
  <Icon icon={copied ? faCheck : faCopy} />
  {copied ? 'Copied' : label}{#if about}<span class="eu-visually-hidden">: {about}</span>{/if}
</button>
