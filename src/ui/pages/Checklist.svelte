<script lang="ts">
  /*
   * The guide's five steps as boxes to tick, with a word of thanks at the fifth. The ticks
   * live in memory only: they last as long as the page is open.
   */
  import { faCheck, faFlagCheckered } from '@fortawesome/free-solid-svg-icons';
  import { nice, toast } from '@eurth/style';
  import Icon from '@eurth/style/components/Icon.svelte';
  import { named } from './nation.svelte';

  let { steps }: { steps: { id: string; label: string }[] } = $props();

  let done = $state<Record<string, boolean>>({});
  let meter: HTMLElement | undefined = $state();
  const count = $derived(steps.filter((step) => done[step.id]).length);
  const all = $derived(count === steps.length);

  let cheered = false;
  $effect(() => {
    if (all && !cheered) {
      toast(`${named()} is on the map. Welcome to Eurth.`);
      if (meter) nice(meter);
    }
    cheered = all;
  });
</script>

<div class="eu-card list">
  <ul>
    {#each steps as step, i (step.id)}
      <li>
        <label class="tick">
          <input type="checkbox" bind:checked={done[step.id]} />
          <span class="box" aria-hidden="true"><Icon icon={faCheck} /></span>
          <span class="eu-step" aria-hidden="true">{i + 1}</span>
          <span class:struck={done[step.id]}>{step.label}</span>
        </label>
        <a href="#{step.id}">Show me how<span class="eu-visually-hidden">: {step.label}</span></a>
      </li>
    {/each}
  </ul>
  <p class="meter" bind:this={meter} aria-live="polite">
    <Icon icon={faFlagCheckered} />
    {#if all}
      <b>All five. {named()} is on the map.</b>
    {:else}
      <span><span class="eu-data">{count} of {steps.length}</span> done. The ticks last as long as this page is open; nothing is saved.</span>
    {/if}
  </p>
</div>

<style>
  .list {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  ul {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0 var(--space-4);
    border-bottom: 1px solid var(--line);
  }

  /* The box to tick is the whole line, the way the suite's pills do it: the real checkbox lies
     unseen over the label, and a drawn box shows the tick, so the target is never a small square. */
  .tick {
    display: inline-flex;
    position: relative;
    flex: 1 1 16rem;
    align-items: center;
    gap: var(--space-3);
    min-height: var(--size-target);
    border-radius: var(--radius-sm);
  }

  .tick input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: pointer;
  }

  .tick:has(input:focus-visible) {
    outline: var(--size-ring) solid var(--focus-ring);
    outline-offset: var(--size-ring);
  }

  .box {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: var(--space-5);
    height: var(--space-5);
    border: 2px solid var(--line-strong);
    border-radius: var(--radius-sm);
    background: var(--surface);
    color: transparent;
  }

  .tick:has(input:checked) .box {
    border-color: var(--selected);
    background: var(--selected);
    color: var(--on-selected);
  }

  .tick:hover .box {
    border-color: var(--ink);
  }

  .struck {
    color: var(--ink-muted);
    text-decoration: line-through;
  }

  li a {
    display: inline-flex;
    align-items: center;
    min-height: var(--size-target);
    font: var(--type-body-sm);
  }

  .meter {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin: 0;
  }
</style>
