<script lang="ts">
  import { Star } from '@lucide/svelte';

  interface Props {
    value: number;
    class?: string;
  }

  let { value, class: className = '' }: Props = $props();

  const rating = $derived(Math.min(5, Math.max(0, Math.round(value))));
</script>

<span
  class={`inline-flex items-center gap-0.5 ${className}`}
  role="img"
  aria-label={`Difficoltà ${rating} su 5`}
  title={`Difficoltà ${rating}/5`}
>
  {#each [1, 2, 3, 4, 5] as star (star)}
    <Star
      class={`h-3.5 w-3.5 ${star <= rating ? 'text-warning' : 'text-text-secondary/50'}`}
      fill={star <= rating ? 'currentColor' : 'none'}
      stroke-width={1.5}
      aria-hidden="true"
    />
  {/each}
</span>
