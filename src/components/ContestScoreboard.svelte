<script lang="ts">
  import { onMount } from 'svelte';
  import type { ScoreboardResponse } from '../lib/contest-types';
  import { scoreBand, scoreBandStyles } from '../lib/scores';
  import { withBase } from '../utils/base';

  interface Props {
    contestSlug: string;
  }

  let { contestSlug }: Props = $props();

  let data = $state<ScoreboardResponse | null>(null);
  let error = $state(false);
  let loading = $state(true);
  let refreshTimer: ReturnType<typeof setInterval> | undefined;

  async function load(): Promise<void> {
    try {
      const response = await fetch(
        withBase(`/api/contests/${encodeURIComponent(contestSlug)}/scoreboard`),
        { headers: { Accept: 'application/json' }, credentials: 'same-origin' },
      );
      if (!response.ok) throw new Error(String(response.status));
      data = (await response.json()) as ScoreboardResponse;
      error = false;
    } catch {
      error = true;
    } finally {
      loading = false;
    }
  }

  onMount(() => {
    void load();
    refreshTimer = setInterval(() => void load(), 5000);
    return () => {
      if (refreshTimer) clearInterval(refreshTimer);
    };
  });
</script>

<section class="jp-scoreboard">
  <header class="jp-panel-head">
    <span class="jp-dots" aria-hidden="true"><i></i><i></i><i></i></span>
    <div>
      <h2 class="jp-panel-title">Classifica</h2>
      <p class="jp-panel-sub">
        {#if data}
          {data.teams.length} squadre · {data.problems.length} problemi
        {:else}
          Caricamento classifica…
        {/if}
      </p>
    </div>
    <span class="jp-chip jp-results-status">
      <span class="jp-run-pulse" style="width:.35rem;height:.35rem;border-radius:99px;background:var(--green)"></span>
      Aggiornamento automatico
    </span>
  </header>

  {#if error}
    <div class="jp-empty">Impossibile caricare la classifica. Riprova tra poco.</div>
  {:else if loading && !data}
    <div class="jp-empty">Caricamento classifica…</div>
  {:else if data && data.teams.length === 0}
    <div class="jp-empty">Nessuna squadra in gara.</div>
  {:else if data}
    <div class="jp-table-wrap">
      <table class="jp-table">
        <thead>
          <tr>
            <th>Squadra</th>
            {#each data.problems as problem (problem.id)}
              <th class="is-center" title={`${problem.title} · ${problem.points} punti`}>
                {problem.label}
                <span class="jp-table-sub">{problem.points} pt</span>
              </th>
            {/each}
            <th class="is-right">Totale</th>
          </tr>
        </thead>
        <tbody>
          {#each data.teams as team, index (team.id)}
            <tr>
              <td>
                <span class="jp-table-rank">{index + 1}°</span>
                <span class="jp-table-team">{team.name}</span>
              </td>
              {#each data.problems as problem (problem.id)}
                {@const cell = team.problems[problem.id] ?? null}
                <td class="is-center">
                  {#if cell}
                    {@const band = scoreBand(cell.percent)}
                    {@const styles = scoreBandStyles[band]}
                    <span
                      class={`jp-badge ${styles.badge}`}
                      title={`${cell.score}/${cell.maxScore} subtask · ${cell.pointsEarned}/${problem.points} punti · ${cell.attempts} tentativi`}
                    >
                      {cell.percent}%
                    </span>
                  {:else}
                    <span class="jp-table-muted" aria-label="nessuna sottomissione">—</span>
                  {/if}
                </td>
              {/each}
              <td class="is-right">
                <span class="jp-table-total">{team.total}</span>
                <span class="jp-table-muted" style="margin-left:.2rem">pt</span>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</section>
