<script lang="ts">
  import { onMount } from 'svelte';
  import { LogIn, UserRound } from '@lucide/svelte';
  import { loadProfile, sessionState } from '../lib/session.svelte';
  import { scoreBand, scoreBandStyles } from '../lib/scores';
  import { withBase } from '../utils/base';

  onMount(() => {
    void loadProfile();
  });

  const student = $derived(sessionState.student);
  const problems = $derived(sessionState.problems);
  const totalAttempts = $derived(
    problems.reduce((sum, problem) => sum + problem.attempts, 0),
  );

  function initials(name: string): string {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }
</script>

{#if !sessionState.loaded}
  <p class="py-8 text-center text-sm text-text-secondary">Caricamento del profilo…</p>
{:else if sessionState.mode === 'student' && student}
  <section class="mb-6 rounded-xl border border-border bg-surface p-6">
    <div class="flex flex-wrap items-center gap-4">
      <span
        class="flex size-14 shrink-0 items-center justify-center rounded-full border border-accent/25 bg-accent/10 text-lg font-extrabold text-accent"
        aria-hidden="true"
      >
        {initials(student.name)}
      </span>
      <div class="min-w-0">
        <h2 class="text-2xl font-extrabold tracking-tight text-text">{student.name}</h2>
        <p class="mt-1 text-sm text-text-secondary">
          {#if student.className}Classe {student.className} · {/if}
          {problems.length}
          {problems.length === 1 ? 'problema iniziato' : 'problemi iniziati'}
          {#if totalAttempts > 0}
            · {totalAttempts} {totalAttempts === 1 ? 'tentativo' : 'tentativi'}
          {/if}
        </p>
      </div>
    </div>
  </section>

  <section class="rounded-xl border border-border bg-surface p-5">
    <h2 class="text-sm font-bold">I tuoi progressi</h2>
    <p class="mt-1 text-xs text-text-secondary">
      Miglior punteggio ottenuto in ogni problema a cui hai partecipato.
    </p>

    {#if problems.length === 0}
      <div class="mt-4 rounded-lg border border-dashed border-border p-8 text-center">
        <p class="text-sm font-semibold">Non hai ancora svolto nessun problema</p>
        <a
          href={withBase('/')}
          class="mt-3 inline-flex items-center rounded-md bg-accent px-4 py-2 text-xs font-bold text-text-inverse no-underline transition-colors hover:bg-accent-hover"
        >
          Vai ai problemi
        </a>
      </div>
    {:else}
      <ul class="m-0 mt-4 flex list-none flex-col gap-2 p-0">
        {#each problems as problem (problem.slug)}
          {@const band = scoreBand(problem.percent)}
          {@const styles = scoreBandStyles[band]}
          <li class="rounded-lg border border-border bg-bg-secondary/40 px-4 py-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <a
                href={withBase(`/problems/${problem.slug}`)}
                class="truncate text-sm font-semibold text-text no-underline hover:text-accent"
              >
                {problem.title}
              </a>
              <span class="flex shrink-0 items-center gap-1.5">
                {#if problem.hasOldTestSet}
                  <span
                    class="rounded-full border border-warning/40 bg-warning/10 px-1.5 py-0.5 text-[0.6rem] font-semibold text-warning"
                    title="Alcune sottomissioni usano una versione precedente dei testcase; il punteggio resta congelato."
                  >
                    Test precedenti
                  </span>
                {/if}
                <span
                  class={`rounded-full border px-2 py-0.5 text-[0.68rem] font-bold ${styles.badge}`}
                >
                  {problem.percent}%
                </span>
              </span>
            </div>
            <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-bg-secondary">
              <div
                class={`h-full rounded-full transition-all ${styles.bar}`}
                style={`width: ${problem.percent}%`}
              ></div>
            </div>
            <div class="mt-1.5 flex items-center justify-between text-xs text-text-secondary">
              <span>Miglior punteggio: {problem.bestScore}/{problem.bestMaxScore}</span>
              <span>
                {problem.attempts}
                {problem.attempts === 1 ? 'tentativo' : 'tentativi'}
              </span>
            </div>
          </li>
        {/each}
      </ul>
    {/if}
  </section>
{:else}
  <section class="mx-auto max-w-md rounded-xl border border-border bg-surface p-8 text-center">
    <UserRound class="mx-auto size-8 text-text-secondary" aria-hidden="true" />
    <h2 class="mt-3 text-lg font-bold">Profilo non disponibile</h2>
    <p class="mt-2 text-sm text-text-secondary">
      Accedi con il tuo codice personale per vedere i tuoi progressi e salvare le
      sottomissioni.
    </p>
    <a
      href={withBase('/accedi/')}
      class="mt-5 inline-flex items-center gap-1.5 rounded-md bg-accent px-4 py-2 text-sm font-bold text-text-inverse no-underline transition-colors hover:bg-accent-hover"
    >
      <LogIn class="size-4" aria-hidden="true" />
      Accedi
    </a>
  </section>
{/if}
