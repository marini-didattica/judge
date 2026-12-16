<script lang="ts">
  import { onDestroy, onMount, tick } from 'svelte';
  import { BookOpenText, ChevronRight, Lightbulb, Minus, Plus, SquareTerminal } from '@lucide/svelte';
  import CodeEditor from './CodeEditor.svelte';
  import ResultsPanel from './ResultsPanel.svelte';
  import SubmissionHistory from './SubmissionHistory.svelte';
  import { JudgeClient, type RunEvent, type RunPhase } from '../lib/judge-client';
  import {
    loadProfile,
    saveContestSubmission,
    saveSubmission,
  } from '../lib/session.svelte';
  import type { ProblemData, RunSummary } from '../lib/types';
  import { withBase } from '../utils/base';

  interface Props {
    problem: ProblemData;
    contest?: { slug: string; title?: string };
  }

  type Tab = 'statement' | 'solutions' | 'submissions';

  interface TabItem {
    id: Tab;
    label: string;
    icon: typeof BookOpenText;
    badge?: number;
  }

  let { problem, contest }: Props = $props();

  const storageKey = `judge:code:${problem.slug}`;
  const fontSizeStorageKey = 'judge:editor:font-size';
  const MIN_FONT_SIZE = 10;
  const MAX_FONT_SIZE = 24;

  let code = $state('');
  let editorFontSize = $state(14);
  let hydrated = $state(false);
  let tab = $state<Tab>('statement');
  let tablist: HTMLDivElement | undefined = $state();
  let phase = $state<RunPhase>('idle');
  let summary = $state<RunSummary | null>(null);
  let running = $state(false);
  let saveState = $state<'saved' | 'saving' | ''>('');
  let currentTest = $state('');
  let completed = $state(0);
  let historyKey = $state(0);
  let judge: JudgeClient | undefined;
  let warmupHandle: ReturnType<typeof setTimeout> | undefined;

  let surrenderOpen = $state(false);
  let countdown = $state(5);
  let countdownTimer: ReturnType<typeof setInterval> | undefined;
  let cancelButton: HTMLButtonElement | undefined = $state();

  const hasSolutions = !contest && problem.solutions.length > 0;

  function clearCountdown(): void {
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = undefined;
    }
  }

  function openSurrender(): void {
    surrenderOpen = true;
    countdown = 5;
    clearCountdown();
    countdownTimer = setInterval(() => {
      countdown = Math.max(0, countdown - 1);
      if (countdown === 0) clearCountdown();
    }, 1000);
    void tick().then(() => cancelButton?.focus());
  }

  function closeSurrender(): void {
    surrenderOpen = false;
    clearCountdown();
  }

  function backToProblem(): void {
    closeSurrender();
    tab = 'statement';
  }

  function revealSolutions(): void {
    if (countdown > 0) return;
    closeSurrender();
    tab = 'solutions';
  }

  function selectTab(next: Tab): void {
    // Opening the solutions is irreversible for this session: ask first and
    // make the student wait a few seconds before the button unlocks.
    if (next === 'solutions' && tab !== 'solutions') {
      openSurrender();
      return;
    }
    tab = next;
  }

  const tabs: TabItem[] = [
    { id: 'statement', label: 'Testo', icon: BookOpenText },
    { id: 'submissions', label: 'Sottomissioni', icon: SquareTerminal },
    ...(hasSolutions
      ? [{ id: 'solutions' as const, label: 'Soluzioni', icon: Lightbulb, badge: problem.solutions.length }]
      : []),
  ];

  function onTablistKeydown(event: KeyboardEvent): void {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();

    const current = tabs.findIndex((item) => item.id === tab);
    let next = current;
    switch (event.key) {
      case 'ArrowRight':
        next = (current + 1) % tabs.length;
        break;
      case 'ArrowLeft':
        next = (current - 1 + tabs.length) % tabs.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = tabs.length - 1;
        break;
    }

    selectTab(tabs[next].id);
    tablist?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  }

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
    const submittedCode = code;
    try {
      const result = await judge.run(problem, submittedCode, handleEvent);
      summary = result;
      if (contest) {
        await saveContestSubmission(contest.slug, {
          problemId: problem.id,
          code: submittedCode,
          score: result.score,
          maxScore: result.maxScore,
          passed: result.passed,
          total: result.total,
          durationMs: result.durationMs,
          compileError: result.compileError ?? null,
        });
      } else {
        const saved = await saveSubmission({
          problemSlug: problem.slug,
          problemTitle: problem.title,
          code: submittedCode,
          score: result.score,
          maxScore: result.maxScore,
          passed: result.passed,
          total: result.total,
          durationMs: result.durationMs,
          compileError: result.compileError ?? null,
        });
        if (saved) historyKey += 1;
      }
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

  function changeEditorFontSize(delta: number): void {
    editorFontSize = Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, editorFontSize + delta));
    try {
      localStorage.setItem(fontSizeStorageKey, String(editorFontSize));
    } catch {
      // Ignore storage failures in restricted browsing contexts.
    }
  }

  onMount(() => {
    void loadProfile();
    try {
      code = localStorage.getItem(storageKey) ?? problem.stub;
      const savedFontSize = Number.parseInt(localStorage.getItem(fontSizeStorageKey) ?? '', 10);
      if (Number.isFinite(savedFontSize)) {
        editorFontSize = Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, savedFontSize));
      }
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
      if (event.key === 'Escape' && surrenderOpen) {
        event.preventDefault();
        backToProblem();
        return;
      }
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
    clearCountdown();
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
  <div
    bind:this={tablist}
    role="tablist"
    aria-label="Sezioni del problema"
    class="mb-4 flex gap-1 rounded-xl border border-border bg-bg-secondary/70 p-1"
    onkeydown={onTablistKeydown}
  >
    {#each tabs as item (item.id)}
      <button
        type="button"
        role="tab"
        id={`tab-${item.id}`}
        aria-selected={tab === item.id}
        aria-controls={`panel-${item.id}`}
        tabindex={tab === item.id ? 0 : -1}
        onclick={() => selectTab(item.id)}
        class={[
          'group flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-2 py-2.5 text-xs font-semibold transition-all duration-200 sm:px-3 sm:text-sm',
          tab === item.id
            ? 'bg-surface text-accent shadow-(--shadow-sm) ring-1 ring-border'
            : 'text-text-secondary hover:bg-surface/60 hover:text-text',
        ]}
      >
        <item.icon class="hidden size-4 shrink-0 sm:block" aria-hidden="true" />
        <span class="truncate">{item.label}</span>
        {#if item.badge}
          <span
            class={[
              'rounded-full px-1.5 py-0.5 text-[0.65rem] font-bold',
              tab === item.id
                ? 'bg-accent/10 text-accent'
                : 'bg-bg-secondary text-text-secondary group-hover:bg-surface',
            ]}
          >
            {item.badge}
          </span>
        {/if}
      </button>
    {/each}
  </div>

  <div class="min-w-0">
    <article
      id="panel-statement"
      role="tabpanel"
      aria-labelledby="tab-statement"
      class="rounded-xl border border-border bg-surface p-6 sm:p-8"
      class:hidden={tab !== 'statement'}
    >
      <div class="prose-judge">
        {@html problem.statementHtml}
      </div>
    </article>

    {#if hasSolutions}
      <article
        id="panel-solutions"
        role="tabpanel"
        aria-labelledby="tab-solutions"
        class="rounded-xl border border-border bg-surface p-6 sm:p-8"
        class:hidden={tab !== 'solutions'}
      >
        <div class="space-y-4">
          {#each problem.solutions as solution, index (solution.slug)}
            <details
              open={index === 0}
              class="group overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-border-secondary group-open:border-border-secondary"
            >
              <summary
                class="flex cursor-pointer list-none items-center gap-3 bg-bg-secondary/60 px-4 py-3 text-base font-bold transition-colors marker:hidden hover:bg-bg-secondary group-open:border-b group-open:border-border group-open:bg-accent/5 group-open:text-accent"
              >
                <span
                  class="flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-text-secondary transition-all group-open:rotate-90 group-open:border-accent/30 group-open:bg-accent/10 group-open:text-accent"
                  aria-hidden="true"
                >
                  <ChevronRight class="size-4" />
                </span>
                <span class="min-w-0 flex-1">{solution.title}</span>
                <span class="text-xs font-medium text-text-secondary group-open:hidden">Apri</span>
                <span class="hidden text-xs font-medium text-accent group-open:inline">Chiudi</span>
              </summary>
              <div class="prose-judge px-4 py-5 sm:px-6">
                {@html solution.html}
              </div>
            </details>
          {/each}
        </div>
      </article>
    {/if}

    <div
      id="panel-submissions"
      role="tabpanel"
      aria-labelledby="tab-submissions"
      class="space-y-4"
      class:hidden={tab !== 'submissions'}
    >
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
          fontSize={editorFontSize}
          class="h-[420px] sm:h-[520px] lg:h-[56vh] lg:max-h-[640px]"
        />

        <footer class="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-2 text-[0.7rem] text-text-secondary">
          <span>Ctrl/Cmd + Enter per eseguire</span>
          <div class="flex items-center gap-3">
            <span>
              {#if saveState === 'saving'}
                Salvataggio…
              {:else if saveState === 'saved'}
                Salvato
              {/if}
            </span>
            <div class="flex items-center gap-1" role="group" aria-label="Dimensione testo editor">
              <button
                type="button"
                class="flex size-6 cursor-pointer items-center justify-center rounded border border-border text-text-secondary transition-colors hover:bg-bg-secondary hover:text-text disabled:cursor-not-allowed disabled:opacity-40"
                onclick={() => changeEditorFontSize(-1)}
                disabled={editorFontSize <= MIN_FONT_SIZE}
                aria-label="Riduci dimensione testo"
                title="Riduci dimensione testo"
              >
                <Minus class="size-3.5" aria-hidden="true" />
              </button>
              <span class="min-w-7 text-center tabular-nums" aria-live="polite">{editorFontSize}px</span>
              <button
                type="button"
                class="flex size-6 cursor-pointer items-center justify-center rounded border border-border text-text-secondary transition-colors hover:bg-bg-secondary hover:text-text disabled:cursor-not-allowed disabled:opacity-40"
                onclick={() => changeEditorFontSize(1)}
                disabled={editorFontSize >= MAX_FONT_SIZE}
                aria-label="Aumenta dimensione testo"
                title="Aumenta dimensione testo"
              >
                <Plus class="size-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </footer>
      </section>

      <ResultsPanel
        {problem}
        {phase}
        {summary}
        {running}
        {currentTest}
        {completed}
        contestMode={Boolean(contest)}
      />
    </div>
  </div>

  {#if !contest}
    <SubmissionHistory
      problem={{ slug: problem.slug, title: problem.title }}
      refreshKey={historyKey}
    />
  {/if}

  {#if surrenderOpen}
    <div
      class="fixed inset-0 z-[var(--z-modal-backdrop)] flex items-center justify-center bg-black/60 p-4"
      role="presentation"
      onclick={(event) => {
        if (event.target === event.currentTarget) backToProblem();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="surrender-title"
        class="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-(--shadow-xl)"
      >
        <h2 id="surrender-title" class="text-lg font-bold">
          Vuoi arrenderti? Dacci un altro tentativo :)
        </h2>
        <div class="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            bind:this={cancelButton}
            type="button"
            class="cursor-pointer rounded-md border border-border px-4 py-2 text-sm font-semibold text-text-secondary transition-colors hover:bg-bg-secondary hover:text-text"
            onclick={backToProblem}
          >
            Torna al problema
          </button>
          <button
            type="button"
            class="cursor-pointer rounded-md bg-accent px-4 py-2 text-sm font-bold text-text-inverse transition-colors enabled:hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-bg-secondary disabled:text-text-secondary"
            disabled={countdown > 0}
            onclick={revealSolutions}
          >
            {countdown > 0 ? `Mostrami la soluzione (${countdown})` : 'Mostrami la soluzione'}
          </button>
        </div>
      </section>
    </div>
  {/if}
</div>
