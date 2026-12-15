<script lang="ts">
  import { Clock3, Code2, TriangleAlert } from '@lucide/svelte';
  import {
    fetchProblemSubmissions,
    sessionState,
    type SubmissionRecord,
  } from '../lib/session.svelte';
  import {
    formatSubmissionDate,
    scoreBand,
    scoreBandStyles,
  } from '../lib/scores';

  interface Props {
    problem: { slug: string; title: string };
    refreshKey?: number;
  }

  let { problem, refreshKey = 0 }: Props = $props();

  let submissions = $state<SubmissionRecord[]>([]);
  let loading = $state(false);
  let failed = $state(false);

  async function load(): Promise<void> {
    if (sessionState.mode !== 'student') return;
    loading = true;
    try {
      submissions = await fetchProblemSubmissions(problem.slug);
      failed = false;
    } catch {
      failed = true;
    } finally {
      loading = false;
    }
  }

  $effect(() => {
    const mode = sessionState.mode;
    const key = refreshKey;
    void problem.slug;
    if (mode === 'student') {
      void key;
      void load();
    } else {
      submissions = [];
    }
  });
</script>

{#if sessionState.mode === 'student'}
  <section
    id="submission-history"
    class="mt-8 overflow-hidden rounded-xl border border-border bg-surface"
    aria-labelledby="submission-history-title"
  >
    <header class="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
      <div>
        <h2 id="submission-history-title" class="text-sm font-bold">Le tue sottomissioni</h2>
        <p class="text-xs text-text-secondary">
          Storico delle esecuzioni salvate per questo problema.
        </p>
      </div>
      {#if submissions.length > 0}
        <span class="rounded-full border border-border bg-bg-secondary px-2.5 py-1 text-xs font-semibold text-text-secondary">
          {submissions.length}
          {submissions.length === 1 ? 'sottomissione' : 'sottomissioni'}
        </span>
      {/if}
    </header>

    <div class="p-4">
      {#if failed}
        <div class="flex items-center gap-2 rounded-lg border border-error/30 bg-error/10 px-3 py-3 text-sm text-error">
          <TriangleAlert class="size-4 shrink-0" aria-hidden="true" />
          Impossibile caricare lo storico delle sottomissioni.
        </div>
      {:else if loading && submissions.length === 0}
        <p class="py-4 text-center text-sm text-text-secondary">Caricamento dello storico…</p>
      {:else if submissions.length === 0}
        <div class="rounded-lg border border-dashed border-border bg-bg-secondary/40 p-6 text-center">
          <p class="text-sm font-semibold">Nessuna sottomissione salvata</p>
          <p class="mt-1 text-xs text-text-secondary">
            Esegui il codice per salvare la tua prima sottomissione.
          </p>
        </div>
      {:else}
        <ol class="m-0 flex list-none flex-col gap-2 p-0">
          {#each submissions as submission (submission.id)}
            {@const band = scoreBand(submission.percent)}
            {@const styles = scoreBandStyles[band]}
            <li class="rounded-lg border border-border bg-bg-secondary/30 px-3 py-2.5 sm:px-4">
              <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <div class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                  <span
                    class={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${styles.badge}`}
                  >
                    {submission.percent}%
                  </span>
                  <span class="flex items-center gap-1.5 text-xs text-text-secondary">
                    <Clock3 class="size-3.5 shrink-0" aria-hidden="true" />
                    {formatSubmissionDate(submission.createdAt)}
                  </span>
                  <span class="flex items-center gap-1.5 text-xs text-text-secondary">
                    <Code2 class="size-3.5 shrink-0" aria-hidden="true" />
                    {submission.score}/{submission.maxScore} subtask
                  </span>
                  <span class="text-xs text-text-secondary">
                    {submission.passed}/{submission.total} test
                  </span>
                  {#if submission.isOldTestSet}
                    <span
                      class="inline-flex items-center rounded-full border border-warning/40 bg-warning/10 px-2 py-0.5 text-[0.65rem] font-semibold text-warning"
                      title="Punteggio congelato: questa sottomissione è stata eseguita con una versione precedente dei testcase."
                    >
                      Test precedenti
                    </span>
                  {/if}
                </div>
                <span class="text-[0.7rem] tabular-nums text-text-secondary">
                  {submission.durationMs} ms
                </span>
              </div>
              {#if submission.compileError}
                <p class="mt-1.5 text-xs font-medium text-error">Errore di sintassi</p>
              {/if}
            </li>
          {/each}
        </ol>
      {/if}
    </div>
  </section>
{/if}
