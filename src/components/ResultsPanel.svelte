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
        return 'is-ok';
      case 'wrong_answer':
      case 'runtime_error':
        return 'is-bad';
      case 'time_limit':
      case 'memory_limit':
      case 'output_limit':
        return 'is-warn';
      case 'judge_error':
        return 'is-info';
      case 'skipped':
        return 'is-muted';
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

<section class="jp-results">
  <header class="jp-panel-head">
    <span class="jp-dots" aria-hidden="true"><i></i><i></i><i></i></span>
    <div>
      <div class="jp-panel-title">Risultato</div>
      <p class="jp-panel-sub">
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
      <span class="jp-badge is-info jp-results-status">
        <span class="jp-run-pulse"></span>
        In corso
      </span>
    {:else if summary}
      <span
        class={`jp-badge jp-results-status ${
          summary.maxScore > 0 && summary.score === summary.maxScore
            ? 'is-ok'
            : summary.score === 0
              ? 'is-bad'
              : 'is-warn'
        }`}
      >
        {summary.score}/{summary.maxScore} subtask
      </span>
    {/if}
  </header>

  <div class="jp-results-body">
    {#if summary?.compileError}
      <div class="jp-compile-error">
        <h3>Errore di sintassi</h3>
        <pre>{summary.compileError}</pre>
      </div>
    {:else if summary?.fatal}
      <div class="jp-fatal">{summary.fatal}</div>
    {/if}

    {#if !summary && !running}
      <div class="jp-empty">
        <strong>Nessuna esecuzione</strong>
        {problem.mode === 'stdin'
          ? 'Il programma legge input.txt e stampa la risposta su stdout.'
          : `Devi implementare la funzione ${problem.entry ?? 'richiesta'} e restituire il valore atteso.`}
      </div>
    {:else if summary}
      <div class="jp-results-summary">
        <span class="jp-chip is-accent">{accepted}/{summary.total} test superati</span>
        {#if summary.fatal}
          <span class="jp-chip tone-warn">esecuzione interrotta</span>
        {/if}
      </div>

      <div class="jp-subtasks">
        {#each summary.subtasks as subtask (subtask.name)}
          <div class="jp-subtask">
            {#if subtask.tests.length > 1 || !subtask.name.startsWith('Test ')}
              <div class={`jp-subtask-head${subtask.passed ? ' is-ok' : ''}`}>
                <span>{subtask.name}</span>
                <span>{subtask.passed ? 'superato' : 'non superato'}</span>
              </div>
            {/if}
            <ul class="jp-test-list">
              {#each subtask.tests as test (test.name)}
                <li class="jp-test-item">
                  <button
                    type="button"
                    class="jp-test-row"
                    onclick={() => toggle(test.name)}
                    aria-expanded={Boolean(expanded[test.name])}
                  >
                    <span class={`jp-test-glyph ${tone(test.verdict)}`} aria-hidden="true">
                      {glyph(test.verdict)}
                    </span>
                    <span class="jp-test-name">Test {test.name}</span>
                    <span class={`jp-test-status ${tone(test.verdict)}`}>
                      {verdictLabel(test.verdict)}
                    </span>
                    <span class="jp-test-time">{formatMs(test.timeMs)}</span>
                    <span class="jp-test-caret" aria-hidden="true">
                      {expanded[test.name] ? '▾' : '▸'}
                    </span>
                  </button>

                  {#if expanded[test.name]}
                    <div class="jp-test-detail">
                      {#if test.message && !contestMode}
                        <div class="jp-detail-block">
                          <h4>Messaggio</h4>
                          <pre class="jp-code-box">{test.message}</pre>
                        </div>
                      {/if}
                      {#if test.memoryMb}
                        <p class="jp-detail-meta">Heap Python: {test.memoryMb} MiB</p>
                      {/if}
                      {#if test.input !== undefined}
                        <div class="jp-detail-block">
                          <h4>{problem.mode === 'stdin' ? 'input.txt' : 'input'}</h4>
                          <pre class="jp-code-box">{pretty(test.input)}</pre>
                        </div>
                      {/if}
                      <div class={`jp-detail-grid${contestMode ? ' jp-detail-grid--single' : ''}`}>
                        {#if problem.mode === 'stdin'}
                          <div class="jp-detail-block">
                            <h4>stdout prodotto</h4>
                            <pre class="jp-code-box">{pretty(test.stdout)}</pre>
                          </div>
                          {#if !contestMode}
                            <div class="jp-detail-block">
                              <h4>stdout atteso</h4>
                              <pre class="jp-code-box">{pretty(test.expectedStdout)}</pre>
                            </div>
                          {/if}
                        {:else}
                          <div class="jp-detail-block">
                            <h4>valore restituito</h4>
                            <pre class="jp-code-box">{pretty(test.output)}</pre>
                          </div>
                          {#if !contestMode}
                            <div class="jp-detail-block">
                              <h4>valore atteso</h4>
                              <pre class="jp-code-box">{pretty(test.expectedOutput)}</pre>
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
