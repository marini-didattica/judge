<script lang="ts">
  interface Props {
    value: number;
  }

  let { value }: Props = $props();

  const rating = $derived(Math.min(5, Math.max(0, Math.round(value))));
</script>

<span
  class="jp-stars"
  role="img"
  aria-label={`Difficoltà ${rating} su 5`}
  title={`Difficoltà ${rating}/5`}
>
  {#each [1, 2, 3, 4, 5] as star (star)}
    <span class={star <= rating ? undefined : 'is-off'}>{star <= rating ? '★' : '☆'}</span>
  {/each}
</span>
