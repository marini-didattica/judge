<script lang="ts">
  import { onMount } from 'svelte';
  import { Check, ChevronDown, Search, X } from '@lucide/svelte';
  import DifficultyRange from './DifficultyRange.svelte';
  import DifficultyStars from './DifficultyStars.svelte';
  import { fuzzyScore } from '../lib/fuzzy.js';
  import { scoreBand, scoreBandStyles } from '../lib/scores';
  import { loadProfile, sessionState } from '../lib/session.svelte';
  import type { ProblemSummary } from '../lib/types';
  import { withBase } from '../utils/base.js';

  interface Props {
    problems: ProblemSummary[];
  }

  let { problems }: Props = $props();

  onMount(() => {
    void loadProfile();
  });

  const progressBySlug = $derived(
    new Map(sessionState.problems.map((progress) => [progress.slug, progress])),
  );

  const difficultyMin = 0;
  const difficultyMax = 5;
  const visibleTagLimit = 12;

  let query = $state('');
  let lower = $state(difficultyMin);
  let upper = $state(difficultyMax);
  let selectedTags = $state<string[]>([]);
  let showAllTags = $state(false);

  const allTags = $derived(
    [...new Set(problems.flatMap((problem) => problem.tags))].sort((a, b) =>
      a.localeCompare(b, 'it'),
    ),
  );

  const displayedTags = $derived(
    showAllTags
      ? allTags
      : allTags.filter((tag, index) => index < visibleTagLimit || selectedTags.includes(tag)),
  );

  const filtersActive = $derived(
    query.trim().length > 0 ||
      lower > difficultyMin ||
      upper < difficultyMax ||
      selectedTags.length > 0,
  );

  const filtered = $derived.by(() => {
    const search = query.trim();
    const matches = problems
      .filter(
        (problem) =>
          problem.difficulty >= lower &&
          problem.difficulty <= upper &&
          selectedTags.every((tag) => problem.tags.includes(tag)),
      )
      .map((problem) => ({
        problem,
        score: search ? fuzzyScore(search, problem.title) : 1,
      }))
      .filter((entry) => entry.score > 0);

    if (search) {
      matches.sort(
        (a, b) =>
          b.score - a.score || a.problem.title.localeCompare(b.problem.title, 'it'),
      );
    }

    return matches.map((entry) => entry.problem);
  });

  const resultLabel = $derived(
    filtered.length === 1 ? '1 problema' : `${filtered.length} problemi`,
  );

  function toggleTag(tag: string): void {
    selectedTags = selectedTags.includes(tag)
      ? selectedTags.filter((item) => item !== tag)
      : [...selectedTags, tag];
  }

  function resetFilters(): void {
    query = '';
    lower = difficultyMin;
    upper = difficultyMax;
    selectedTags = [];
    showAllTags = false;
  }
</script>

{#if problems.length === 0}
  <div class="rounded-xl border border-dashed border-border p-10 text-center">
    <p class="font-semibold">Nessun problema disponibile</p>
    <p class="mt-2 text-sm text-text-secondary">
      Aggiungi una cartella in <code class="font-mono">content/raw/</code> per iniziare.
    </p>
  </div>
{:else}
  <section
    aria-label="Filtra i problemi"
    class="mb-6 rounded-xl border border-border bg-surface p-4 sm:p-5"
  >
    <div class="grid gap-3 md:grid-cols-[minmax(0,1fr)_20rem]">
      <div class="rounded-lg border border-border bg-bg-secondary/40 px-4 py-3">
        <label
          for="problem-search"
          class="text-xs font-semibold uppercase tracking-wide text-text-secondary"
        >
          Cerca
        </label>
        <div class="relative mt-2">
          <Search
            class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-secondary"
            aria-hidden="true"
          />
          <input
            id="problem-search"
            type="text"
            bind:value={query}
            placeholder="Cerca per nome…"
            autocomplete="off"
            spellcheck="false"
            class="w-full rounded-lg border border-border bg-surface py-2 pl-9 pr-9 text-sm text-text transition-colors placeholder:text-text-secondary/70 focus:border-accent"
          />
          {#if query}
            <button
              type="button"
              class="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-bg-secondary hover:text-text"
              onclick={() => (query = '')}
              aria-label="Cancella la ricerca"
            >
              <X class="size-4" />
            </button>
          {/if}
        </div>
      </div>

      <DifficultyRange min={difficultyMin} max={difficultyMax} bind:lower bind:upper />
    </div>

    {#if allTags.length > 0}
      <div class="mt-4 border-t border-border pt-4">
        <div class="mb-2 flex items-center justify-between gap-2">
          <p class="text-xs font-semibold uppercase tracking-wide text-text-secondary">Tag</p>
          {#if selectedTags.length > 0}
            <button
              type="button"
              class="text-xs font-semibold text-accent hover:underline"
              onclick={() => (selectedTags = [])}
            >
              Azzera tag
            </button>
          {/if}
        </div>

        <div class="flex flex-wrap gap-1.5">
          {#each displayedTags as tag (tag)}
            <button
              type="button"
              aria-pressed={selectedTags.includes(tag)}
              onclick={() => toggleTag(tag)}
              class={[
                'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                selectedTags.includes(tag)
                  ? 'border-accent/40 bg-accent/10 text-accent'
                  : 'border-border bg-bg-secondary text-text-secondary hover:border-border-secondary hover:text-text',
              ]}
            >
              {#if selectedTags.includes(tag)}
                <Check class="size-3" aria-hidden="true" />
              {/if}
              {tag}
            </button>
          {/each}

          {#if allTags.length > visibleTagLimit}
            <button
              type="button"
              class="inline-flex items-center gap-1 rounded-full border border-dashed border-border px-3 py-1 text-xs font-medium text-text-secondary transition-colors hover:border-border-secondary hover:text-text"
              onclick={() => (showAllTags = !showAllTags)}
              aria-expanded={showAllTags}
            >
              {showAllTags ? 'Meno tag' : `+${allTags.length - visibleTagLimit} tag`}
              <ChevronDown
                class={`size-3 transition-transform ${showAllTags ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
          {/if}
        </div>
      </div>
    {/if}

    <div
      class="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3"
    >
      <p class="text-sm text-text-secondary" aria-live="polite">
        {filtersActive ? resultLabel : `${problems.length} problemi in totale`}
      </p>
      {#if filtersActive}
        <button
          type="button"
          class="rounded-md border border-border px-3 py-1.5 text-xs font-semibold text-text-secondary transition-colors hover:bg-bg-secondary hover:text-text"
          onclick={resetFilters}
        >
          Azzera filtri
        </button>
      {/if}
    </div>
  </section>

  {#if filtered.length > 0}
    <div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {#each filtered as problem (problem.slug)}
        <a
          href={withBase(`/problems/${problem.slug}`)}
          class="group flex h-full flex-col rounded-xl border border-border bg-surface p-5 no-underline transition-all hover:border-accent hover:shadow-(--shadow-md)"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <h2 class="text-lg font-bold text-text transition-colors group-hover:text-accent">
                {problem.title}
              </h2>
              {#if problem.subtitle}
                <p class="mt-1 line-clamp-2 text-sm text-text-secondary">{problem.subtitle}</p>
              {/if}
            </div>
            <span
              class="shrink-0 rounded-full border border-border bg-bg-secondary px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-text-secondary"
            >
              {problem.mode === 'stdin' ? 'stdin / stdout' : 'funzione'}
            </span>
          </div>

          <div class="mt-4 flex flex-wrap items-center gap-2">
            <DifficultyStars value={problem.difficulty} />
            <span class="text-xs text-text-secondary">
              {problem.testCount} test · {problem.subtaskCount} subtask
            </span>
          </div>

          {#if problem.tags.length > 0}
            <ul class="mt-3 flex flex-wrap gap-1.5">
              {#each problem.tags as tag (tag)}
                <li>
                  <span
                    class="inline-flex items-center rounded-full border border-border bg-bg-secondary px-2.5 py-0.5 text-xs font-medium text-text-secondary"
                  >
                    {tag}
                  </span>
                </li>
              {/each}
            </ul>
          {/if}

          {#if sessionState.mode === 'student'}
            {@const progress = progressBySlug.get(problem.slug)}
            {#if progress}
              {@const band = scoreBand(progress.percent)}
              {@const styles = scoreBandStyles[band]}
              <div class="mt-4">
                <div class="flex items-center justify-between gap-2 text-[0.7rem] font-semibold">
                  <span class="text-text-secondary">Miglior punteggio</span>
                  <span class={styles.text}>{progress.percent}%</span>
                </div>
                <div class="mt-1.5 h-2 overflow-hidden rounded-full bg-bg-secondary">
                  <div
                    class={`h-full rounded-full transition-all ${styles.bar}`}
                    style={`width: ${progress.percent}%`}
                  ></div>
                </div>
              </div>
            {/if}
          {/if}

          <div class="mt-auto flex items-center justify-between gap-3 pt-4 text-xs text-text-secondary">
            <span>{problem.timeLimitMs} ms · {problem.memoryLimitMb} MiB</span>
            <span class="flex items-center gap-1 font-semibold text-accent">
              Apri
              <span aria-hidden="true" class="transition-transform group-hover:translate-x-0.5">
                →
              </span>
            </span>
          </div>
        </a>
      {/each}
    </div>
  {:else}
    <div class="rounded-xl border border-dashed border-border p-10 text-center">
      <p class="font-semibold">Nessun problema trovato</p>
      <p class="mt-2 text-sm text-text-secondary">
        Prova a cambiare la ricerca o ad allargare i filtri.
      </p>
      <button
        type="button"
        class="mt-4 rounded-md border border-border px-3 py-1.5 text-xs font-semibold text-text-secondary transition-colors hover:bg-bg-secondary hover:text-text"
        onclick={resetFilters}
      >
        Azzera i filtri
      </button>
    </div>
  {/if}
{/if}
