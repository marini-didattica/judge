<script lang="ts">
  import { onMount } from 'svelte';
  import { loadProfile, sessionState } from '../lib/session.svelte';
  import { withBase } from '../utils/base';

  onMount(() => {
    void loadProfile();
  });
</script>

{#if sessionState.loaded && sessionState.mode === 'guest'}
  <div role="status" class="o-guest-banner">
    <div class="o-guest-banner-inner">
      <p>
        <span aria-hidden="true">[!] </span>
        Stai navigando come ospite: i codici e i punti dei problemi non verranno salvati.
      </p>
      <a href={withBase('/accedi/')}>Accedi per salvare i progressi</a>
    </div>
  </div>
{/if}
