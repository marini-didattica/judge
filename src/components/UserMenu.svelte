<script lang="ts">
  import { onMount } from 'svelte';
  import { LogIn, LogOut, UserRound } from '@lucide/svelte';
  import { loadProfile, sessionState } from '../lib/session.svelte';
  import { withBase } from '../utils/base';

  onMount(() => {
    void loadProfile();
  });

  const student = $derived(sessionState.student);
</script>

{#if sessionState.loaded}
  {#if sessionState.mode === 'student' && student}
    <div class="flex items-center gap-1">
      <a
        href={withBase('/profilo/')}
        class="inline-flex items-center gap-1.5 rounded-[var(--radius-lg)] px-2.5 py-1.5 text-sm font-medium text-text-secondary no-underline transition-colors hover:bg-bg-secondary hover:text-text"
        title={`Profilo di ${student.name}`}
        aria-label={`Profilo di ${student.name}`}
      >
        <UserRound class="size-4 shrink-0" aria-hidden="true" />
        <span class="hidden max-w-32 truncate sm:inline">{student.name}</span>
      </a>
      <form method="POST" action={withBase('/__logout')}>
        <button
          type="submit"
          class="inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-lg)] px-2.5 py-1.5 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-secondary hover:text-text"
          title="Esci"
          aria-label="Esci"
        >
          <LogOut class="size-4 shrink-0" aria-hidden="true" />
          <span class="hidden sm:inline">Esci</span>
        </button>
      </form>
    </div>
  {:else}
    <a
      href={withBase('/accedi/')}
      class="inline-flex items-center gap-1.5 rounded-[var(--radius-lg)] px-2.5 py-1.5 text-sm font-medium text-text-secondary no-underline transition-colors hover:bg-bg-secondary hover:text-text"
    >
      <LogIn class="size-4 shrink-0" aria-hidden="true" />
      <span>Accedi</span>
    </a>
  {/if}
{/if}
