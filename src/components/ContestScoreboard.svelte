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

<section class="overflow-hidden rounded-xl border border-border bg-surface">
  <header class="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
    <div>
      <h2 class="text-sm font-bold">Classifica</h2>
      <p class="text-xs text-text-secondary">
        {#if data}
          {data.teams.length} squadre · {data.problems.length} problemi
        {:else}
          Caricamento classifica…
        {/if}
      </p>
    </div>
    <span class="inline-flex items-center gap-1.5 text-[0.68rem] text-text-secondary">
      <span class="size-1.5 animate-pulse rounded-full bg-success"></span>
      Aggiornamento automatico
    </span>
  </header>

  {#if error}
    <div class="p-6 text-center text-sm text-error">
      Impossibile caricare la classifica. Riprova tra poco.
    </div>
  {:else if loading && !data}
    <div class="p-8 text-center text-sm text-text-secondary">Caricamento classifica…</div>
  {:else if data && data.teams.length === 0}
    <div class="p-8 text-center text-sm text-text-secondary">Nessuna squadra in gara.</div>
  {:else if data}
    <div class="overflow-x-auto">
      <table class="w-full min-w-[42rem] border-collapse text-sm">
        <thead>
          <tr class="border-b border-border bg-bg-secondary/50 text-left text-[0.7rem] uppercase tracking-wide text-text-secondary">
            <th class="px-4 py-2.5 font-semibold">Squadra</th>
            {#each data.problems as problem (problem.id)}
              <th class="px-3 py-2.5 text-center font-semibold" title={`${problem.title} · ${problem.points} punti`}>
                {problem.label}
                <span class="block text-[0.6rem] font-normal normal-case text-text-secondary">
                  {problem.points} pt
                </span>
              </th>
            {/each}
            <th class="px-4 py-2.5 text-right font-semibold">Totale</th>
          </tr>
        </thead>
        <tbody>
          {#each data.teams as team, index (team.id)}
            <tr class="border-b border-border/70 last:border-b-0">
              <td class="px-4 py-3">
                <span class="mr-2 text-xs font-semibold tabular-nums text-text-secondary">
                  {index + 1}°
                </span>
                <span class="font-semibold text-text">{team.name}</span>
              </td>
              {#each data.problems as problem (problem.id)}
                {@const cell = team.problems[problem.id] ?? null}
                <td class="px-3 py-3 text-center">
                  {#if cell}
                    {@const band = scoreBand(cell.percent)}
                    {@const styles = scoreBandStyles[band]}
                    <span
                      class={`inline-flex min-w-12 items-center justify-center rounded-full border px-2 py-0.5 text-[0.68rem] font-bold ${styles.badge}`}
                      title={`${cell.score}/${cell.maxScore} subtask · ${cell.pointsEarned}/${problem.points} punti · ${cell.attempts} tentativi`}
                    >
                      {cell.percent}%
                    </span>
                  {:else}
                    <span class="text-xs text-text-secondary/60" aria-label="nessuna sottomissione">—</span>
                  {/if}
                </td>
              {/each}
              <td class="px-4 py-3 text-right">
                <span class="text-base font-extrabold tabular-nums text-text">{team.total}</span>
                <span class="ml-1 text-[0.65rem] font-medium text-text-secondary">pt</span>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</section>
