import {
  TIME_LIMIT_GRACE_MS,
  toWorkerTestCase,
  type WorkerInbound,
  type WorkerOutbound,
  type WorkerProblem,
} from './judge-protocol';
import type {
  ProblemData,
  RunSummary,
  SubtaskResult,
  TestResult,
  Verdict,
} from './types';

const INIT_TIMEOUT_MS = 180_000;

export type RunPhase =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'compiling'
  | 'running'
  | 'finished';

export type RunEvent =
  | { type: 'phase'; phase: RunPhase; message?: string }
  | { type: 'compile-result'; ok: boolean; message?: string }
  | { type: 'test-start'; index: number; name: string }
  | { type: 'test-result'; index: number; result: TestResult }
  | { type: 'summary'; summary: RunSummary };

interface ActiveRun {
  runId: number;
  problem: ProblemData;
  startedAt: number;
  results: TestResult[];
  activeIndex: number | null;
  compileError?: string;
  fatal?: string;
  finished: boolean;
  timer: ReturnType<typeof setTimeout> | null;
  resolve: (summary: RunSummary) => void;
  emit: (event: RunEvent) => void;
}

function emptyResult(name: string, subtask: string | null, verdict: Verdict): TestResult {
  return { name, subtask, verdict, timeMs: 0 };
}

function buildSummary(run: ActiveRun): RunSummary {
  const { problem, results } = run;
  const groups = new Map<string, { name: string; tests: TestResult[] }>();

  for (const test of problem.tests) {
    const key = test.subtask ?? `test:${test.name}`;
    if (!groups.has(key)) {
      groups.set(key, {
        name: test.subtask ?? `Test ${test.name}`,
        tests: [],
      });
    }
    const result = results.find((item) => item.name === test.name);
    groups.get(key)?.tests.push(
      result ?? emptyResult(test.name, test.subtask, 'skipped'),
    );
  }

  const subtasks: SubtaskResult[] = [...groups.values()].map((group) => {
    const passed = group.tests.length > 0 && group.tests.every((test) => test.verdict === 'accepted');
    return {
      name: group.name,
      passed,
      points: passed ? 1 : 0,
      maxPoints: 1,
      tests: group.tests,
    };
  });

  return {
    results,
    subtasks,
    score: subtasks.filter((subtask) => subtask.passed).length,
    maxScore: subtasks.length,
    passed: results.filter((result) => result.verdict === 'accepted').length,
    total: problem.tests.length,
    fatal: run.fatal,
    compileError: run.compileError,
    durationMs: Math.round(performance.now() - run.startedAt),
  };
}

function verdictLabel(verdict: Verdict): string {
  switch (verdict) {
    case 'accepted':
      return 'Corretto';
    case 'wrong_answer':
      return 'Risposta errata';
    case 'runtime_error':
      return 'Errore di esecuzione';
    case 'time_limit':
      return 'Tempo limite';
    case 'memory_limit':
      return 'Memoria esaurita';
    case 'output_limit':
      return 'Output eccessivo';
    case 'judge_error':
      return 'Errore del grader';
    case 'skipped':
      return 'Non eseguito';
  }
}

export class JudgeClient {
  private worker: Worker | null = null;
  private initPromise: Promise<void> | null = null;
  private initResolve: (() => void) | null = null;
  private initReject: ((error: Error) => void) | null = null;
  private initTimer: ReturnType<typeof setTimeout> | null = null;
  private active: ActiveRun | null = null;
  private disposed = false;
  private nextRunId = 1;
  private ready = false;

  constructor(private readonly pyodideIndexURL: string) {}

  get isReady(): boolean {
    return this.ready;
  }

  /** Start downloading Pyodide before the student presses Run. */
  warmup(emit: (event: RunEvent) => void = () => {}): void {
    if (this.disposed || this.worker) return;
    this.ensureWorker(emit).catch(() => {
      // The error is reported through the event stream; a later Run retries.
    });
  }

  private teardownWorker(): void {
    if (this.initTimer) clearTimeout(this.initTimer);
    this.initTimer = null;
    this.worker?.terminate();
    this.worker = null;
    this.initPromise = null;
    this.initResolve = null;
    this.initReject = null;
    this.ready = false;
  }

  private ensureWorker(emit: (event: RunEvent) => void): Promise<void> {
    if (this.disposed) return Promise.reject(new Error('Judge client disposed'));
    if (this.worker && this.initPromise) return this.initPromise;

    emit({ type: 'phase', phase: 'loading', message: 'Caricamento del runtime Python…' });

    const worker = new Worker(new URL('../workers/pyodide.worker.ts', import.meta.url), {
      type: 'module',
    });
    this.worker = worker;
    this.ready = false;

    this.initPromise = new Promise<void>((resolve, reject) => {
      this.initResolve = resolve;
      this.initReject = reject;
    });

    worker.onmessage = (event: MessageEvent<WorkerOutbound>) => {
      this.handleMessage(event.data, emit);
    };
    worker.onerror = (event) => {
      const message = event.message || 'Errore nel worker Python.';
      if (this.active) {
        this.failActive(message);
      } else {
        this.initReject?.(new Error(message));
        this.teardownWorker();
      }
    };

    this.initTimer = setTimeout(() => {
      const message = 'Il runtime Python non si è caricato in tempo.';
      if (this.active) {
        this.failActive(message);
      } else {
        this.initReject?.(new Error(message));
        this.teardownWorker();
      }
    }, INIT_TIMEOUT_MS);

    const init: WorkerInbound = { type: 'init', pyodideIndexURL: this.pyodideIndexURL };
    worker.postMessage(init);
    return this.initPromise;
  }

  private handleMessage(message: WorkerOutbound, emit: (event: RunEvent) => void): void {
    if (message.type === 'ready') {
      if (this.initTimer) clearTimeout(this.initTimer);
      this.initTimer = null;
      this.ready = true;
      this.initResolve?.();
      this.initResolve = null;
      this.initReject = null;
      if (!this.active) emit({ type: 'phase', phase: 'ready' });
      return;
    }

    if (message.type === 'init-error') {
      this.ready = false;
      this.initReject?.(new Error(message.message));
      this.initReject = null;
      this.initResolve = null;
      this.teardownWorker();
      if (!this.active) {
        emit({ type: 'phase', phase: 'idle', message: message.message });
      }
      return;
    }

    const run = this.active;
    if (!run || run.runId !== message.runId) return;

    switch (message.type) {
      case 'compile-start': {
        run.emit({ type: 'phase', phase: 'compiling', message: 'Compilazione del codice…' });
        this.armTimer(run, Math.max(6000, run.problem.timeLimitMs * 3), () => {
          this.failActive('Compilazione troppo lenta: il codice non è stato eseguito.');
        });
        break;
      }
      case 'compile-result': {
        run.emit({ type: 'compile-result', ok: message.ok, message: message.message });
        if (!message.ok) {
          run.compileError = message.message || 'Errore di sintassi.';
          this.clearTimer(run);
        }
        break;
      }
      case 'test-start': {
        run.activeIndex = message.index;
        run.emit({ type: 'test-start', index: message.index, name: message.name });
        run.emit({ type: 'phase', phase: 'running', message: 'Esecuzione dei test…' });
        this.armTimer(
          run,
          Math.max(run.problem.timeLimitMs, 250) + TIME_LIMIT_GRACE_MS,
          () => {
            this.failActive(
              `Tempo limite superato (${run.problem.timeLimitMs} ms) sul test ${message.name}.`,
              'time_limit',
            );
          },
        );
        break;
      }
      case 'test-result': {
        this.clearTimer(run);
        const test = run.problem.tests[message.index];
        const result: TestResult = {
          ...message.result,
          name: test?.name ?? `test ${message.index + 1}`,
          subtask: test?.subtask ?? null,
        };
        run.results[message.index] = result;
        run.emit({ type: 'test-result', index: message.index, result });
        break;
      }
      case 'fatal': {
        const result: TestResult = {
          name: run.problem.tests[message.index]?.name ?? `test ${message.index + 1}`,
          subtask: run.problem.tests[message.index]?.subtask ?? null,
          verdict: message.verdict,
          timeMs: 0,
          message: message.message,
        };
        run.results[message.index] = result;
        run.fatal = message.message;
        run.emit({ type: 'test-result', index: message.index, result });
        this.finishActive(message.message, true);
        break;
      }
      case 'run-done': {
        this.finishActive();
        break;
      }
    }
  }

  private armTimer(run: ActiveRun, ms: number, onTimeout: () => void): void {
    this.clearTimer(run);
    run.timer = setTimeout(onTimeout, ms);
  }

  private clearTimer(run: ActiveRun): void {
    if (run.timer) clearTimeout(run.timer);
    run.timer = null;
  }

  private failActive(message: string, verdict: Verdict = 'runtime_error'): void {
    const run = this.active;
    if (!run || run.finished) return;
    run.fatal = message;
    const index = run.activeIndex;
    if (index !== null) {
      const test = run.problem.tests[index];
      if (test) {
        run.results[index] = {
          name: test.name,
          subtask: test.subtask,
          verdict,
          timeMs: 0,
          message,
        };
      }
    }
    // If the worker is stuck or the interpreter is in an unknown state, throw
    // it away. The next Run starts a fresh one.
    this.finishActive(message, true);
  }

  private finishActive(fatal?: string, terminate = false): void {
    const run = this.active;
    if (!run || run.finished) return;
    run.finished = true;
    this.clearTimer(run);
    if (fatal !== undefined) run.fatal = fatal;
    const memoryHit = run.results.some((result) => result.verdict === 'memory_limit');
    if (terminate || memoryHit) this.teardownWorker();
    this.active = null;
    const summary = buildSummary(run);
    run.emit(verdictSummaryEvent(summary));
    run.resolve(summary);
  }

  async run(
    problem: ProblemData,
    code: string,
    emit: (event: RunEvent) => void,
  ): Promise<RunSummary> {
    if (this.disposed) throw new Error('Judge client disposed');
    if (this.active) throw new Error('A submission is already running');

    const results: TestResult[] = problem.tests.map((test) =>
      emptyResult(test.name, test.subtask, 'skipped'),
    );

    try {
      await this.ensureWorker(emit);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      emit({ type: 'phase', phase: 'idle', message });
      return buildSummary({
        runId: 0,
        problem,
        startedAt: performance.now(),
        results,
        activeIndex: null,
        fatal: message,
        finished: true,
        timer: null,
        resolve: () => {},
        emit,
      });
    }

    const runId = this.nextRunId++;
    const workerProblem: WorkerProblem = {
      mode: problem.mode,
      entry: problem.entry,
      grader: problem.grader,
      tests: problem.tests.map(toWorkerTestCase),
      timeLimitMs: problem.timeLimitMs,
      memoryLimitMb: problem.memoryLimitMb,
    };

    return new Promise<RunSummary>((resolve) => {
      const run: ActiveRun = {
        runId,
        problem,
        startedAt: performance.now(),
        results,
        activeIndex: null,
        finished: false,
        timer: null,
        resolve,
        emit,
      };
      this.active = run;
      emit({ type: 'phase', phase: 'compiling', message: 'Invio del codice…' });

      const message: WorkerInbound = { type: 'run', runId, code, problem: workerProblem };
      this.worker?.postMessage(message);
    });
  }

  dispose(): void {
    this.disposed = true;
    this.teardownWorker();
    this.active = null;
  }
}

function verdictSummaryEvent(summary: RunSummary): RunEvent {
  return { type: 'summary', summary };
}

export { verdictLabel };
