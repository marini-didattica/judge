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

<div class="jp-filter-box">
  <div class="jp-filter-row">
    <span class="jp-filter-label">Difficoltà</span>
    <span class="jp-filter-value">
      {#if lower === min && upper === max}
        Tutte
      {:else}
        {lower}–{upper}
      {/if}
    </span>
  </div>

  <div class="jp-difficulty-track">
    <div class="jp-difficulty-rail"></div>
    <div
      class="jp-difficulty-fill"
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

  <div class="jp-difficulty-ends">
    <span>Facile</span>
    <span>Difficile</span>
  </div>
</div>
