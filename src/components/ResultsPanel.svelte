<script lang="ts">
  import { verdictLabel, type RunPhase } from '../lib/judge-client';
  import type { ProblemData, RunSummary, Verdict } from '../lib/types';

  interface Props {
    problem: ProblemData;
    phase: RunPhase;
    summary: RunSummary | null;
    running: boolean;
    currentTest?: string;
    completed?: number;
    contestMode?: boolean;
  }

  let {
    problem,
    phase,
    summary,
    running,
    currentTest = '',
    completed = 0,
    contestMode = false,
  }: Props = $props();

  let expanded = $state<Record<string, boolean>>({});

  function tone(verdict: Verdict): string {
    switch (verdict) {
      case 'accepted':
        return 'border-success/30 bg-success/10 text-success';
      case 'wrong_answer':
      case 'runtime_error':
        return 'border-error/30 bg-error/10 text-error';
      case 'time_limit':
      case 'memory_limit':
      case 'output_limit':
        return 'border-warning/40 bg-warning/10 text-warning';
      case 'judge_error':
        return 'border-info/30 bg-info/10 text-info';
      case 'skipped':
        return 'border-border bg-bg-secondary text-text-secondary';
    }
  }

  function glyph(verdict: Verdict): string {
    switch (verdict) {
      case 'accepted':
        return '✓';
      case 'skipped':
        return '·';
      default:
        return '✗';
    }
  }

  function pretty(value: string | undefined): string {
    if (value === undefined) return '';
    if (value === '') return '(vuoto)';
    return value;
  }

  function formatMs(ms: number): string {
    if (ms < 10) return `${ms.toFixed(1)} ms`;
    return `${Math.round(ms)} ms`;
  }

  function toggle(key: string): void {
    expanded = { ...expanded, [key]: !expanded[key] };
  }

  const allTests = $derived(
    summary ? summary.results.filter((test) => test.verdict !== 'skipped') : [],
  );
  const accepted = $derived(allTests.filter((test) => test.verdict === 'accepted').length);
</script>

<section class="min-w-0 overflow-hidden rounded-xl border border-border bg-surface">
  <header class="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
    <div>
      <h2 class="text-sm font-bold">Risultato</h2>
      <p class="text-xs text-text-secondary">
        {#if running}
          {#if phase === 'loading'}
            Caricamento di Python nel browser…
          {:else if phase === 'compiling'}
            Compilazione in corso…
          {:else}
            Test {Math.min(completed + 1, problem.tests.length)}/{problem.tests.length}{#if currentTest}
              · {currentTest}{/if}
          {/if}
        {:else if summary}
          {summary.durationMs} ms totali · {summary.passed}/{summary.total} test
        {:else}
          Premi «Esegui» per provare il codice.
        {/if}
      </p>
    </div>
    {#if running}
      <span
        class="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent"
      >
        <span class="size-2 animate-pulse rounded-full bg-accent"></span>
        In corso
      </span>
    {:else if summary}
      <span
        class={[
          'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold',
          summary.maxScore > 0 && summary.score === summary.maxScore
            ? tone('accepted')
            : tone('wrong_answer'),
        ]}
      >
        {summary.score}/{summary.maxScore} subtask
      </span>
    {/if}
  </header>

  <div class="min-w-0 p-4">
    {#if summary?.compileError}
      <div class="rounded-lg border border-error/30 bg-error/10 p-4">
        <p class="mb-2 text-sm font-bold text-error">Errore di sintassi</p>
        <pre class="max-h-72 max-w-full overflow-auto whitespace-pre-wrap font-mono text-xs text-error">{summary.compileError}</pre>
      </div>
    {:else if summary?.fatal}
      <div class="mb-4 rounded-lg border border-warning/40 bg-warning/10 p-4 text-sm text-warning">
        {summary.fatal}
      </div>
    {/if}

    {#if !summary && !running}
      <div class="rounded-lg border border-dashed border-border bg-bg-secondary/50 p-6 text-center">
        <p class="text-sm font-medium">Nessuna esecuzione</p>
        <p class="mt-1 text-xs text-text-secondary">
          {problem.mode === 'stdin'
            ? 'Il programma legge input.txt e stampa la risposta su stdout.'
            : `Devi implementare la funzione ${problem.entry ?? 'richiesta'} e restituire il valore atteso.`}
        </p>
      </div>
    {:else if summary}
      <div class="mb-4 flex flex-wrap items-center gap-2 text-xs">
        <span class="rounded-full border border-border bg-bg-secondary px-2.5 py-1 font-medium">
          {accepted}/{summary.total} test superati
        </span>
        {#if summary.fatal}
          <span class="rounded-full border border-warning/40 bg-warning/10 px-2.5 py-1 font-medium text-warning">
            esecuzione interrotta
          </span>
        {/if}
      </div>

      <div class="max-h-[70vh] space-y-3 overflow-y-auto overscroll-contain pr-1">
        {#each summary.subtasks as subtask (subtask.name)}
          <div class="overflow-hidden rounded-lg border border-border">
            {#if subtask.tests.length > 1 || !subtask.name.startsWith('Test ')}
              <div
                class={[
                  'flex items-center justify-between gap-3 px-3 py-2 text-xs font-semibold',
                  subtask.passed ? 'bg-success/10 text-success' : 'bg-bg-secondary text-text-secondary',
                ]}
              >
                <span class="truncate">{subtask.name}</span>
                <span>{subtask.passed ? 'superato' : 'non superato'}</span>
              </div>
            {/if}
            <ul class="divide-y divide-border">
              {#each subtask.tests as test (test.name)}
                <li>
                  <button
                    type="button"
                    class="flex w-full items-center gap-3 px-3 py-2 text-left text-xs transition-colors hover:bg-bg-secondary/60"
                    onclick={() => toggle(test.name)}
                    aria-expanded={Boolean(expanded[test.name])}
                  >
                    <span
                      class={[
                        'inline-flex size-5 shrink-0 items-center justify-center rounded-full border text-[0.7rem] font-bold',
                        tone(test.verdict),
                      ]}
                      aria-hidden="true">{glyph(test.verdict)}</span
                    >
                    <span class="min-w-0 flex-1 truncate font-medium">Test {test.name}</span>
                    <span class={['shrink-0 font-semibold', test.verdict === 'accepted' ? 'text-success' : test.verdict === 'skipped' ? 'text-text-secondary' : 'text-error']}>
                      {verdictLabel(test.verdict)}
                    </span>
                    <span class="w-20 shrink-0 text-right text-text-secondary">{formatMs(test.timeMs)}</span>
                    <span class="text-text-secondary" aria-hidden="true">
                      {expanded[test.name] ? '▾' : '▸'}
                    </span>
                  </button>

                  {#if expanded[test.name]}
                    <div class="space-y-3 border-t border-border bg-bg-secondary/40 px-3 py-3 text-xs">
                      {#if test.message && !contestMode}
                        <div>
                          <p class="mb-1 font-semibold text-text-secondary">Messaggio</p>
                          <pre class="max-h-52 max-w-full overflow-auto whitespace-pre-wrap font-mono text-[0.7rem]">{test.message}</pre>
                        </div>
                      {/if}
                      {#if test.memoryMb}
                        <p class="text-text-secondary">Heap Python: {test.memoryMb} MiB</p>
                      {/if}
                      {#if test.input !== undefined}
                        <div class="min-w-0">
                          <p class="mb-1 font-semibold text-text-secondary">
                            {problem.mode === 'stdin' ? 'input.txt' : 'input'}
                          </p>
                          <pre class="max-h-44 max-w-full overflow-auto whitespace-pre-wrap rounded-md border border-border bg-surface p-2 font-mono text-[0.7rem]">{pretty(test.input)}</pre>
                        </div>
                      {/if}
                      <div class={['grid min-w-0 gap-3', contestMode ? 'grid-cols-1' : 'sm:grid-cols-2']}>
                        {#if problem.mode === 'stdin'}
                          <div class="min-w-0">
                            <p class="mb-1 font-semibold text-text-secondary">stdout prodotto</p>
                            <pre class="max-h-44 max-w-full overflow-auto whitespace-pre-wrap rounded-md border border-border bg-surface p-2 font-mono text-[0.7rem]">{pretty(test.stdout)}</pre>
                          </div>
                          {#if !contestMode}
                            <div class="min-w-0">
                              <p class="mb-1 font-semibold text-text-secondary">stdout atteso</p>
                              <pre class="max-h-44 max-w-full overflow-auto whitespace-pre-wrap rounded-md border border-border bg-surface p-2 font-mono text-[0.7rem]">{pretty(test.expectedStdout)}</pre>
                            </div>
                          {/if}
                        {:else}
                          <div class="min-w-0">
                            <p class="mb-1 font-semibold text-text-secondary">valore restituito</p>
                            <pre class="max-h-44 max-w-full overflow-auto whitespace-pre-wrap rounded-md border border-border bg-surface p-2 font-mono text-[0.7rem]">{pretty(test.output)}</pre>
                          </div>
                          {#if !contestMode}
                            <div class="min-w-0">
                              <p class="mb-1 font-semibold text-text-secondary">valore atteso</p>
                              <pre class="max-h-44 max-w-full overflow-auto whitespace-pre-wrap rounded-md border border-border bg-surface p-2 font-mono text-[0.7rem]">{pretty(test.expectedOutput)}</pre>
                            </div>
                          {/if}
                        {/if}
                      </div>
                    </div>
                  {/if}
                </li>
              {/each}
            </ul>
          </div>
        {/each}
      </div>
    {/if}
  </div>
</section>
