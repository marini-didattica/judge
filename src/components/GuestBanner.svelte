<script lang="ts">
  import { onMount } from 'svelte';
  import { TriangleAlert } from '@lucide/svelte';
  import { loadProfile, sessionState } from '../lib/session.svelte';
  import { withBase } from '../utils/base';

  onMount(() => {
    void loadProfile();
  });
</script>

{#if sessionState.loaded && sessionState.mode === 'guest'}
  <div
    role="status"
    class="border-b-2 border-warning/60 bg-warning/15 text-warning"
  >
    <div
      class="mx-auto flex max-w-[72rem] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-6 py-3"
    >
      <p class="flex items-start gap-2 text-sm font-bold sm:items-center">
        <TriangleAlert class="mt-0.5 size-4 shrink-0 sm:mt-0" aria-hidden="true" />
        <span>
          Stai navigando come ospite: i codici e i punti dei problemi non verranno salvati.
        </span>
      </p>
      <a
        href={withBase('/accedi/')}
        class="inline-flex shrink-0 items-center rounded-md border border-warning/50 bg-surface px-3 py-1.5 text-xs font-bold text-warning no-underline transition-colors hover:bg-warning/10"
      >
        Accedi per salvare i progressi
      </a>
    </div>
  </div>
{/if}
