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

<div class="jp-workspace">
  <div
    bind:this={tablist}
    role="tablist"
    aria-label="Sezioni del problema"
    class="jp-tabs"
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
        class="jp-tab"
      >
        <item.icon class="jp-tab-icon" aria-hidden="true" />
        <span>{item.label}</span>
        {#if item.badge}
          <span class="jp-tab-count">{item.badge}</span>
        {/if}
      </button>
    {/each}
  </div>

  <div class="min-w-0">
    <article
      id="panel-statement"
      role="tabpanel"
      aria-labelledby="tab-statement"
      class="o-sheet jp-statement"
      style="--hue: 200"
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
        class="o-sheet jp-statement"
        style="--hue: 45"
        class:hidden={tab !== 'solutions'}
      >
        {#each problem.solutions as solution, index (solution.slug)}
          <details open={index === 0} class="o-detail jp-solution-detail">
            <summary class="o-detail-summary">
              <span class="o-detail-mark" aria-hidden="true">
                <span class="o-mark-open">+</span><span class="o-mark-close">−</span>
              </span>
              <span class="o-detail-title">{solution.title}</span>
              {#if index === 0}
                <ChevronRight class="jp-solution-chevron" aria-hidden="true" />
              {/if}
            </summary>
            <div class="o-detail-body">
              <div class="prose-judge">
                {@html solution.html}
              </div>
            </div>
          </details>
        {/each}
      </article>
    {/if}

    <div
      id="panel-submissions"
      role="tabpanel"
      aria-labelledby="tab-submissions"
      class="jp-workspace"
      class:hidden={tab !== 'submissions'}
    >
      <section class="jp-panel">
        <header class="jp-panel-head">
          <span class="jp-dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <div>
            <div class="jp-panel-title">La tua soluzione</div>
            <p class="jp-panel-sub">
              {problem.mode === 'stdin'
                ? 'Leggi input.txt · scrivi su stdout'
                : `Implementa ${problem.entry ?? 'la funzione richiesta'}`}
            </p>
          </div>
          <div class="jp-panel-actions">
            <button
              type="button"
              class="jp-btn"
              onclick={resetStub}
              disabled={running}
            >
              Reimposta
            </button>
            <button
              type="button"
              class="jp-run-btn"
              onclick={() => void run()}
              disabled={running}
            >
              {#if running}
                <span class="jp-run-pulse"></span>
                Esecuzione…
              {:else}
                ▸ Esegui
              {/if}
            </button>
          </div>
        </header>

        <CodeEditor
          bind:value={code}
          readOnly={running}
          onRun={() => void run()}
          fontSize={editorFontSize}
          class="jp-editor-wrap"
        />

        <footer class="jp-editor-foot">
          <span>Ctrl/Cmd + Enter per eseguire</span>
          <div class="jp-font-controls">
            <span aria-live="polite">
              {#if saveState === 'saving'}
                Salvataggio…
              {:else if saveState === 'saved'}
                Salvato
              {/if}
            </span>
            <button
              type="button"
              class="jp-icon-btn"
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
              class="jp-icon-btn"
              onclick={() => changeEditorFontSize(1)}
              disabled={editorFontSize >= MAX_FONT_SIZE}
              aria-label="Aumenta dimensione testo"
              title="Aumenta dimensione testo"
            >
              <Plus class="size-3.5" aria-hidden="true" />
            </button>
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

      {#if !contest && tab === 'submissions'}
        <SubmissionHistory
          problem={{ slug: problem.slug, title: problem.title }}
          refreshKey={historyKey}
        />
      {/if}
    </div>
  </div>

  {#if surrenderOpen}
    <div
      class="jp-modal-backdrop"
      role="presentation"
      onclick={(event) => {
        if (event.target === event.currentTarget) backToProblem();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="surrender-title"
        class="jp-modal"
      >
        <h2 id="surrender-title">Vuoi arrenderti? Dacci un altro tentativo :)</h2>
        <div class="jp-modal-actions">
          <button
            bind:this={cancelButton}
            type="button"
            class="m-btn"
            onclick={backToProblem}
          >
            Torna al problema
          </button>
          <button
            type="button"
            class="o-btn-primary"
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
