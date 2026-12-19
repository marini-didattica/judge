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

  function hueFor(difficulty: number): number {
    const hues = [200, 200, 150, 45, 20, 305];
    return hues[Math.min(5, Math.max(0, Math.round(difficulty)))] ?? 200;
  }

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
  <div class="jp-empty">
    <strong>Nessun problema disponibile</strong>
    Aggiungi una cartella in <code>content/raw/</code> per iniziare.
  </div>
{:else}
  <section aria-label="Filtra i problemi" class="jp-filters">
    <div class="jp-filter-grid">
      <div class="jp-filter-box">
        <label for="problem-search" class="jp-filter-label">Cerca</label>
        <div class="jp-search-wrap">
          <Search class="jp-search-icon" aria-hidden="true" />
          <input
            id="problem-search"
            type="text"
            bind:value={query}
            placeholder="Cerca per nome…"
            autocomplete="off"
            spellcheck="false"
            class="jp-search-input"
          />
          {#if query}
            <button
              type="button"
              class="jp-search-clear"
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
      <div class="jp-filter-tags">
        <div class="jp-filter-tags-head">
          <span class="jp-filter-label">Tag</span>
          {#if selectedTags.length > 0}
            <button
              type="button"
              class="jp-tag-btn is-ghost"
              onclick={() => (selectedTags = [])}
            >
              Azzera tag
            </button>
          {/if}
        </div>

        <div class="jp-tag-list">
          {#each displayedTags as tag (tag)}
            <button
              type="button"
              class={`jp-tag-btn${selectedTags.includes(tag) ? ' is-active' : ''}`}
              aria-pressed={selectedTags.includes(tag)}
              onclick={() => toggleTag(tag)}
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
              class="jp-tag-btn is-ghost"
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

    <div class="jp-filter-foot">
      <p aria-live="polite">
        {filtersActive ? resultLabel : `${problems.length} problemi in totale`}
      </p>
      {#if filtersActive}
        <button type="button" class="jp-tag-btn is-ghost" onclick={resetFilters}>
          Azzera filtri
        </button>
      {/if}
    </div>
  </section>

  {#if filtered.length > 0}
    <div class="jp-grid">
      {#each filtered as problem (problem.slug)}
        <a
          href={withBase(`/problems/${problem.slug}`)}
          class="jp-card"
          style={`--hue:${hueFor(problem.difficulty)}`}
        >
          <div class="jp-card-top">
            <span class="jp-card-code">PY</span>
            <span class="jp-card-mode">
              {problem.mode === 'stdin' ? 'stdin / stdout' : 'funzione'}
            </span>
            <span class="jp-card-arrow" aria-hidden="true">→</span>
          </div>

          <h2>{problem.title}</h2>
          {#if problem.subtitle}
            <p class="jp-card-sub">{problem.subtitle}</p>
          {/if}

          <div class="jp-card-meta">
            <DifficultyStars value={problem.difficulty} />
            <span>{problem.testCount} test</span>
            <span>{problem.subtaskCount} subtask</span>
          </div>

          {#if problem.tags.length > 0}
            <ul class="jp-tags-inline">
              {#each problem.tags as tag (tag)}
                <li>{tag}</li>
              {/each}
            </ul>
          {/if}

          {#if sessionState.mode === 'student'}
            {@const progress = progressBySlug.get(problem.slug)}
            {#if progress}
              {@const band = scoreBand(progress.percent)}
              {@const styles = scoreBandStyles[band]}
              <div class="jp-card-progress">
                <div class="jp-card-progress-label">
                  <span>Miglior punteggio</span>
                  <span class={styles.text}>{progress.percent}%</span>
                </div>
                <div class="jp-bar">
                  <div
                    class={`jp-bar-fill ${styles.bar}`}
                    style={`width: ${progress.percent}%`}
                  ></div>
                </div>
              </div>
            {/if}
          {/if}

          <div class="jp-card-foot">
            <span>{problem.timeLimitMs} ms · {problem.memoryLimitMb} MiB</span>
            <span class="jp-card-cta">Apri →</span>
          </div>
        </a>
      {/each}
    </div>
  {:else}
    <div class="jp-empty">
      <strong>Nessun problema trovato</strong>
      Prova a cambiare la ricerca o ad allargare i filtri.
      <div>
        <button type="button" class="m-btn" onclick={resetFilters}>Azzera i filtri</button>
      </div>
    </div>
  {/if}
{/if}
