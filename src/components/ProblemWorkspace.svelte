<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import CodeEditor from './CodeEditor.svelte';
  import ResultsPanel from './ResultsPanel.svelte';
  import { JudgeClient, type RunEvent, type RunPhase } from '../lib/judge-client';
  import type { ProblemData, RunSummary } from '../lib/types';
  import { withBase } from '../utils/base';

  interface Props {
    problem: ProblemData;
  }

  let { problem }: Props = $props();

  const storageKey = `judge:code:${problem.slug}`;

  let code = $state('');
  let hydrated = $state(false);
  let tab = $state<'statement' | 'solutions' | 'submissions'>('statement');
  let phase = $state<RunPhase>('idle');
  let summary = $state<RunSummary | null>(null);
  let running = $state(false);
  let saveState = $state<'saved' | 'saving' | ''>('');
  let currentTest = $state('');
  let completed = $state(0);
  let judge: JudgeClient | undefined;
  let warmupHandle: ReturnType<typeof setTimeout> | undefined;

  const hasSolutions = problem.solutions.length > 0;

  function handleEvent(event: RunEvent): void {
    switch (event.type) {
      case 'phase':
        phase = event.phase;
        break;
      case 'test-start':
        currentTest = event.name;
        break;
      case 'test-result':
        completed = Math.max(completed, event.index + 1);
        break;
      case 'summary':
        summary = event.summary;
        break;
      default:
        break;
    }
  }

  async function run(): Promise<void> {
    if (running || !judge) return;
    running = true;
    summary = null;
    completed = 0;
    currentTest = '';
    phase = 'compiling';
    try {
      const result = await judge.run(problem, code, handleEvent);
      summary = result;
    } finally {
      running = false;
      phase = 'finished';
    }
  }

  function resetStub(): void {
    if (code === problem.stub) return;
    const confirmed = window.confirm(
      "Vuoi davvero ripristinare il codice iniziale? Le modifiche non salvate andranno perse.",
    );
    if (!confirmed) return;
    code = problem.stub;
    summary = null;
  }

  onMount(() => {
    try {
      code = localStorage.getItem(storageKey) ?? problem.stub;
    } catch {
      code = problem.stub;
    }
    hydrated = true;

    judge = new JudgeClient(withBase('/pyodide/'));

    // Downloading Pyodide takes a few seconds. Start while the student reads
    // the statement, but keep the first paint light.
    warmupHandle = setTimeout(() => {
      judge?.warmup(handleEvent);
    }, 1800);

    const onKeydown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        void run();
      }
    };
    window.addEventListener('keydown', onKeydown);

    return () => {
      window.removeEventListener('keydown', onKeydown);
    };
  });

  onDestroy(() => {
    if (warmupHandle) clearTimeout(warmupHandle);
    judge?.dispose();
  });

  $effect(() => {
    if (!hydrated) return;
    const value = code;
    saveState = 'saving';
    const handle = setTimeout(() => {
      try {
        localStorage.setItem(storageKey, value);
        saveState = 'saved';
      } catch {
        saveState = '';
      }
    }, 300);
    return () => clearTimeout(handle);
  });
</script>

<div>
  <div class="mb-3 flex items-center gap-1 border-b border-border">
    <button
      type="button"
      class:list={[
        '-mb-px border-b-2 px-4 py-2 text-sm font-semibold transition-colors',
        tab === 'statement'
          ? 'border-accent text-text'
          : 'border-transparent text-text-secondary hover:text-text',
      ]}
      onclick={() => (tab = 'statement')}
    >
      Testo
    </button>
    {#if hasSolutions}
      <button
        type="button"
        class:list={[
          '-mb-px border-b-2 px-4 py-2 text-sm font-semibold transition-colors',
          tab === 'solutions'
            ? 'border-accent text-text'
            : 'border-transparent text-text-secondary hover:text-text',
        ]}
        onclick={() => (tab = 'solutions')}
      >
        Soluzioni
        <span class="ml-1 rounded-full bg-bg-secondary px-1.5 py-0.5 text-[0.65rem] text-text-secondary"
          >{problem.solutions.length}</span
        >
      </button>
    {/if}
    <button
      type="button"
      class:list={[
        '-mb-px border-b-2 px-4 py-2 text-sm font-semibold transition-colors',
        tab === 'submissions'
          ? 'border-accent text-text'
          : 'border-transparent text-text-secondary hover:text-text',
      ]}
      onclick={() => (tab = 'submissions')}
    >
      Sottomissioni
    </button>
  </div>

  <div class="min-w-0">
    <article
      class="rounded-xl border border-border bg-surface p-6 sm:p-8"
      class:hidden={tab !== 'statement'}
    >
      <div class="prose-judge">
        {@html problem.statementHtml}
      </div>
    </article>

    {#if hasSolutions}
      <article
        class="rounded-xl border border-border bg-surface p-6 sm:p-8"
        class:hidden={tab !== 'solutions'}
      >
        <div class="space-y-8">
          {#each problem.solutions as solution, index (solution.slug)}
            <details open={index === 0} class="group">
              <summary
                class="cursor-pointer list-none rounded-lg border border-border bg-bg-secondary/60 px-4 py-3 text-base font-bold marker:hidden"
              >
                <span class="mr-2 text-accent transition-transform group-open:rotate-90">▸</span>
                {solution.title}
              </summary>
              <div class="prose-judge mt-5">
                {@html solution.html}
              </div>
            </details>
          {/each}
        </div>
      </article>
    {/if}

    <div class="space-y-4" class:hidden={tab !== 'submissions'}>
      <section class="overflow-hidden rounded-xl border border-border bg-surface">
        <header class="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div>
            <h2 class="text-sm font-bold">La tua soluzione</h2>
            <p class="text-xs text-text-secondary">
              {problem.mode === 'stdin'
                ? 'Leggi input.txt · scrivi su stdout'
                : `Implementa ${problem.entry ?? 'la funzione richiesta'}`}
            </p>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              class="rounded-md border border-border px-3 py-1.5 text-xs font-semibold text-text-secondary transition-colors hover:bg-bg-secondary hover:text-text disabled:cursor-not-allowed disabled:opacity-50"
              onclick={resetStub}
              disabled={running}
            >
              Reimposta
            </button>
            <button
              type="button"
              class="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-1.5 text-xs font-bold text-text-inverse transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
              onclick={() => void run()}
              disabled={running}
            >
              {#if running}
                <span class="size-2 animate-pulse rounded-full bg-current"></span>
                Esecuzione…
              {:else}
                Esegui
              {/if}
            </button>
          </div>
        </header>

        <CodeEditor
          bind:value={code}
          readOnly={running}
          onRun={() => void run()}
          class="h-[420px] sm:h-[520px] lg:h-[56vh] lg:max-h-[640px]"
        />

        <footer class="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-2 text-[0.7rem] text-text-secondary">
          <span>Ctrl/Cmd + Enter per eseguire · il codice resta nel browser</span>
          <span>
            {#if saveState === 'saving'}
              Salvataggio…
            {:else if saveState === 'saved'}
              Salvato
            {/if}
          </span>
        </footer>
      </section>

      <ResultsPanel
        {problem}
        {phase}
        {summary}
        {running}
        {currentTest}
        {completed}
      />
    </div>
  </div>
</div>
