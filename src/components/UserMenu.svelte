<script lang="ts">
  import { onMount } from 'svelte';
  import { ChevronDown, LogIn, LogOut } from '@lucide/svelte';
  import { loadProfile, sessionState } from '../lib/session.svelte';
  import { scoreBand, scoreBandStyles } from '../lib/scores';
  import { withBase } from '../utils/base';

  let open = $state(false);
  let container: HTMLDivElement | undefined = $state();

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

  function onWindowClick(event: MouseEvent) {
    if (!open || !container) return;
    if (event.composedPath().includes(container)) return;
    open = false;
  }

  function onWindowKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') open = false;
  }
</script>

<svelte:window onclick={onWindowClick} onkeydown={onWindowKeydown} />

{#if sessionState.loaded}
  {#if sessionState.mode === 'student' && student}
    <div class="relative" bind:this={container}>
      <button
        type="button"
        class="inline-flex cursor-pointer items-center gap-2 rounded-full border border-accent/35 bg-accent/10 py-1 pl-1 pr-2.5 text-sm font-semibold text-accent shadow-(--shadow-sm) transition-all hover:border-accent/60 hover:bg-accent/15"
        aria-haspopup="dialog"
        aria-expanded={open}
        onclick={() => (open = !open)}
      >
        <span
          class="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-[0.65rem] font-extrabold text-text-inverse"
          aria-hidden="true"
        >
          {initials(student.name)}
        </span>
        <span class="hidden max-w-36 truncate sm:inline">{student.name}</span>
        <ChevronDown
          class={`size-3.5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {#if open}
        <div
          class="absolute right-0 top-[calc(100%+0.6rem)] z-[var(--z-dropdown)] w-[min(23rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-border bg-surface shadow-(--shadow-lg)"
          role="dialog"
          aria-label="Profilo studente"
        >
          <div class="flex items-center gap-3 border-b border-border bg-accent/5 px-4 py-4">
            <span
              class="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-extrabold text-text-inverse"
              aria-hidden="true"
            >
              {initials(student.name)}
            </span>
            <div class="min-w-0">
              <p class="truncate font-bold text-text">{student.name}</p>
              <p class="mt-0.5 text-xs text-text-secondary">
                {#if student.className}Classe {student.className} · {/if}
                {problems.length}
                {problems.length === 1 ? 'problema iniziato' : 'problemi iniziati'}
                {#if totalAttempts > 0}
                  · {totalAttempts} {totalAttempts === 1 ? 'tentativo' : 'tentativi'}
                {/if}
              </p>
            </div>
          </div>

          <div class="max-h-[min(24rem,60vh)] overflow-y-auto px-3 py-3">
            <p class="mb-2 px-1 text-[0.68rem] font-semibold uppercase tracking-wide text-text-secondary">
              I tuoi progressi
            </p>

            {#if problems.length === 0}
              <p class="rounded-lg border border-dashed border-border px-3 py-5 text-center text-xs text-text-secondary">
                Non hai ancora svolto nessun problema.
              </p>
            {:else}
              <ul class="m-0 flex list-none flex-col gap-2 p-0">
                {#each problems as problem (problem.slug)}
                  {@const band = scoreBand(problem.percent)}
                  {@const styles = scoreBandStyles[band]}
                  <li class="rounded-lg border border-border bg-bg-secondary/40 px-3 py-2.5">
                    <div class="flex items-center justify-between gap-2">
                      <a
                        href={withBase(`/problems/${problem.slug}`)}
                        class="truncate text-sm font-semibold text-text no-underline hover:text-accent"
                        onclick={() => (open = false)}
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
                    <div class="mt-1.5 flex items-center justify-between text-[0.68rem] text-text-secondary">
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
          </div>

          <form method="POST" action={withBase('/__logout')} class="border-t border-border p-3">
            <button
              type="submit"
              class="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm font-semibold text-error transition-colors hover:bg-error/10"
            >
              <LogOut class="size-4" aria-hidden="true" />
              Esci
            </button>
          </form>
        </div>
      {/if}
    </div>
  {:else}
    <a
      href={withBase('/accedi/')}
      class="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent px-4 py-2 text-sm font-bold text-text-inverse no-underline shadow-(--shadow-sm) transition-colors hover:bg-accent-hover"
    >
      <LogIn class="size-4" aria-hidden="true" />
      Accedi
    </a>
  {/if}
{/if}
