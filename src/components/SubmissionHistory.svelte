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
  <section id="submission-history" class="jp-history" aria-labelledby="submission-history-title">
    <header class="jp-panel-head">
      <span class="jp-dots" aria-hidden="true"><i></i><i></i><i></i></span>
      <div>
        <h2 id="submission-history-title" class="jp-panel-title">Le tue sottomissioni</h2>
        <p class="jp-panel-sub">Storico delle esecuzioni salvate per questo problema.</p>
      </div>
      {#if submissions.length > 0}
        <span class="jp-badge jp-results-status">
          {submissions.length}
          {submissions.length === 1 ? 'sottomissione' : 'sottomissioni'}
        </span>
      {/if}
    </header>

    <div class="jp-history-body">
      {#if failed}
        <div class="jp-fatal">
          <TriangleAlert class="size-4 shrink-0" aria-hidden="true" />
          Impossibile caricare lo storico delle sottomissioni.
        </div>
      {:else if loading && submissions.length === 0}
        <p class="jp-detail-meta" style="text-align:center;padding:0.9rem 0">Caricamento dello storico…</p>
      {:else if submissions.length === 0}
        <div class="jp-empty">
          <strong>Nessuna sottomissione salvata</strong>
          Esegui il codice per salvare la tua prima sottomissione.
        </div>
      {:else}
        <ol class="jp-history-list">
          {#each submissions as submission (submission.id)}
            {@const band = scoreBand(submission.percent)}
            {@const styles = scoreBandStyles[band]}
            <li class="jp-history-row">
              <div class="jp-history-line">
                <div class="jp-history-facts">
                  <span class={`jp-badge ${styles.badge}`}>{submission.percent}%</span>
                  <span>
                    <Clock3 aria-hidden="true" />
                    {formatSubmissionDate(submission.createdAt)}
                  </span>
                  <span>
                    <Code2 aria-hidden="true" />
                    {submission.score}/{submission.maxScore} subtask
                  </span>
                  <span>{submission.passed}/{submission.total} test</span>
                  {#if submission.isOldTestSet}
                    <span
                      class="jp-badge is-warn"
                      title="Punteggio congelato: questa sottomissione è stata eseguita con una versione precedente dei testcase."
                    >
                      Test precedenti
                    </span>
                  {/if}
                </div>
                <span class="jp-detail-meta">{submission.durationMs} ms</span>
              </div>
              {#if submission.compileError}
                <p class="jp-history-syntax">Errore di sintassi</p>
              {/if}
            </li>
          {/each}
        </ol>
      {/if}
    </div>
  </section>
{/if}
