<script lang="ts">
  interface Props {
    min?: number;
    max?: number;
    step?: number;
    lower?: number;
    upper?: number;
  }

  let { min = 0, max = 5, step = 1, lower = $bindable(0), upper = $bindable(5) }: Props = $props();

  let active = $state<'lower' | 'upper'>('lower');

  const percent = (value: number) => ((value - min) / (max - min)) * 100;

  function setLower(event: Event): void {
    active = 'lower';
    const input = event.currentTarget as HTMLInputElement;
    const next = Math.min(Number(input.value), upper);
    lower = next;
    // If the bounds are equal, setting the same state value would not re-render
    // the input; snap the native control back explicitly.
    if (Number(input.value) !== next) input.value = String(next);
  }

  function setUpper(event: Event): void {
    active = 'upper';
    const input = event.currentTarget as HTMLInputElement;
    const next = Math.max(Number(input.value), lower);
    upper = next;
    if (Number(input.value) !== next) input.value = String(next);
  }
</script>

<div class="rounded-lg border border-border bg-bg-secondary/40 px-4 py-3">
  <div class="flex items-center justify-between gap-2">
    <span class="text-xs font-semibold uppercase tracking-wide text-text-secondary">Difficoltà</span>
    <span class="rounded-full border border-border bg-surface px-2 py-0.5 text-xs font-semibold">
      {#if lower === min && upper === max}
        Tutte
      {:else}
        {lower}–{upper}
      {/if}
    </span>
  </div>

  <div class="relative mt-3 h-6">
    <div class="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-border"></div>
    <div
      class="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-accent"
      style={`left:${percent(lower)}%; right:${100 - percent(upper)}%`}
    ></div>

    <input
      type="range"
      {min}
      {max}
      {step}
      value={lower}
      oninput={setLower}
      class="range-input"
      style={`z-index:${active === 'lower' ? 4 : 3}`}
      aria-label="Difficoltà minima"
      aria-valuetext={`${lower} su ${max}`}
    />
    <input
      type="range"
      {min}
      {max}
      {step}
      value={upper}
      oninput={setUpper}
      class="range-input"
      style={`z-index:${active === 'upper' ? 4 : 3}`}
      aria-label="Difficoltà massima"
      aria-valuetext={`${upper} su ${max}`}
    />
  </div>

  <div class="mt-1 flex justify-between text-[0.65rem] font-medium text-text-secondary">
    <span>Facile</span>
    <span>Difficile</span>
  </div>
</div>

<style>
  .range-input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 1.5rem;
    margin: 0;
    appearance: none;
    -webkit-appearance: none;
    background: transparent;
    pointer-events: none;
  }

  .range-input::-webkit-slider-runnable-track {
    height: 1.5rem;
    background: transparent;
    border: 0;
  }

  .range-input::-moz-range-track {
    height: 1.5rem;
    background: transparent;
    border: 0;
  }

  .range-input::-webkit-slider-thumb {
    width: 1.1rem;
    height: 1.1rem;
    margin-top: 0.2rem;
    appearance: none;
    -webkit-appearance: none;
    border: 2px solid var(--color-surface);
    border-radius: 9999px;
    background: var(--color-accent);
    box-shadow: var(--shadow-sm);
    cursor: grab;
    pointer-events: auto;
  }

  .range-input::-moz-range-thumb {
    width: 1.1rem;
    height: 1.1rem;
    border: 2px solid var(--color-surface);
    border-radius: 9999px;
    background: var(--color-accent);
    box-shadow: var(--shadow-sm);
    cursor: grab;
    pointer-events: auto;
  }

  .range-input:active::-webkit-slider-thumb {
    cursor: grabbing;
  }

  .range-input:active::-moz-range-thumb {
    cursor: grabbing;
  }

  .range-input:focus-visible::-webkit-slider-thumb {
    outline: 2px solid var(--color-accent);
    outline-offset: 2px;
  }

  .range-input:focus-visible::-moz-range-thumb {
    outline: 2px solid var(--color-accent);
    outline-offset: 2px;
  }
</style>
