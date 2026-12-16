/// <reference lib="webworker" />

import {
  OUTPUT_LIMIT_CHARS,
  type WorkerInbound,
  type WorkerOutbound,
  type WorkerProblem,
  type WorkerTestPayload,
} from '../lib/judge-protocol';
import { JUDGE_DRIVER } from './judge-driver.js';

const MB = 1024 * 1024;
/** Hard ceiling for the whole worker, even across several submissions. */
const MAX_WORKER_HEAP_MB = 512;

let pyodide: any = null;
let runJudge: ((payload: string) => unknown) | null = null;
let compileJudge: ((payload: string) => unknown) | null = null;
let baselineBytes = 0;
let memoryCapBytes = Number.POSITIVE_INFINITY;

// Pyodide and user allocations go through WebAssembly.Memory.grow. Refusing
// growth above the cap turns a runaway allocation into a JS exception instead
// of letting the tab's memory pressure grow without bound.
const nativeGrow = WebAssembly.Memory.prototype.grow;
WebAssembly.Memory.prototype.grow = function (this: WebAssembly.Memory, delta: number) {
  const next = this.buffer.byteLength + delta * 65536;
  if (next > memoryCapBytes) {
    throw new Error('__JUDGE_MEMORY_LIMIT__');
  }
  return nativeGrow.call(this, delta);
};

function post(message: WorkerOutbound): void {
  self.postMessage(message);
}

function currentMemoryBytes(): number {
  try {
    const heap = pyodide?._module?.HEAPU8 ?? pyodide?.API?.HEAPU8;
    if (heap?.buffer) return heap.buffer.byteLength as number;
  } catch {
    // Fall through.
  }
  return 0;
}

function setMemoryLimit(limitMb: number): void {
  const current = currentMemoryBytes();
  const floor = baselineBytes > 0 ? current : Math.max(current, 128 * MB);
  const perRun = floor + Math.max(16, limitMb) * MB;
  const absoluteMax = baselineBytes > 0 ? baselineBytes + MAX_WORKER_HEAP_MB * MB : perRun;
  memoryCapBytes = Math.min(perRun, absoluteMax);
}

function releaseMemoryCap(): void {
  memoryCapBytes = Number.POSITIVE_INFINITY;
}

function stringifyPyResult(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value && typeof (value as { toString(): string }).toString === 'function') {
    const text = (value as { toString(): string }).toString();
    try {
      (value as { destroy?: () => void }).destroy?.();
    } catch {
      // Ignore teardown errors.
    }
    return text;
  }
  return String(value);
}

function detectFatal(error: unknown): { verdict: 'memory_limit' | 'runtime_error'; message: string } {
  const message = error instanceof Error ? error.message : String(error);
  if (/__JUDGE_MEMORY_LIMIT__|Cannot enlarge memory|memory access out of bounds|out of memory|MemoryError/i.test(message)) {
    return {
      verdict: 'memory_limit',
      message: 'Limite di memoria superato dal programma.',
    };
  }
  return { verdict: 'runtime_error', message };
}

async function initialize(indexURL: string): Promise<void> {
  try {
    const normalized = indexURL.endsWith('/') ? indexURL : `${indexURL}/`;
    const pyodideModule = await import(/* @vite-ignore */ `${normalized}pyodide.mjs`);
    pyodide = await pyodideModule.loadPyodide({ indexURL: normalized });

    pyodide.runPython(JUDGE_DRIVER);
    const run = pyodide.globals.get('__judge_run');
    const compile = pyodide.globals.get('__judge_compile');
    if (typeof run !== 'function' || typeof compile !== 'function') {
      throw new Error('Il runtime Python non ha esposto le funzioni del giudice.');
    }
    runJudge = run;
    compileJudge = compile;
    baselineBytes = currentMemoryBytes();

    post({ type: 'ready', pyodideVersion: String(pyodide.version ?? 'unknown') });
  } catch (error) {
    post({
      type: 'init-error',
      message: error instanceof Error ? error.message : String(error),
    });
  }
}

function payloadFor(problem: WorkerProblem, testSource: string): string {
  return JSON.stringify({
    mode: problem.mode,
    entry: problem.entry,
    grader: problem.grader,
    output_limit: OUTPUT_LIMIT_CHARS,
    test_source: testSource,
  });
}

async function runSubmission(runId: number, code: string, problem: WorkerProblem): Promise<void> {
  if (!runJudge || !compileJudge) {
    post({
      type: 'fatal',
      runId,
      index: 0,
      verdict: 'runtime_error',
      message: 'Il runtime Python non è ancora pronto.',
    });
    return;
  }

  setMemoryLimit(problem.memoryLimitMb);
  post({ type: 'compile-start', runId });

  try {
    const compiled = JSON.parse(
      stringifyPyResult(compileJudge(JSON.stringify({ source: code }))),
    ) as { ok: boolean; message?: string };

    if (!compiled.ok) {
      post({
        type: 'compile-result',
        runId,
        ok: false,
        message: compiled.message || 'Errore di sintassi.',
      });
      post({ type: 'run-done', runId });
      return;
    }

    post({ type: 'compile-result', runId, ok: true });

    for (let index = 0; index < problem.tests.length; index += 1) {
      const test = problem.tests[index];
      post({ type: 'test-start', runId, index, name: test.name });

      const started = performance.now();
      try {
        const raw = runJudge(payloadFor(problem, test.source));
        const parsed = JSON.parse(stringifyPyResult(raw)) as WorkerTestPayload;
        parsed.timeMs = performance.now() - started;
        const memoryMb = currentMemoryBytes() / MB;
        if (memoryMb > 0) parsed.memoryMb = Math.round(memoryMb * 10) / 10;
        post({ type: 'test-result', runId, index, result: parsed });
      } catch (error) {
        const fatal = detectFatal(error);
        post({
          type: 'fatal',
          runId,
          index,
          verdict: fatal.verdict,
          message: fatal.message,
        });
        return;
      }
    }

    post({ type: 'run-done', runId });
  } catch (error) {
    const fatal = detectFatal(error);
    post({
      type: 'fatal',
      runId,
      index: 0,
      verdict: fatal.verdict,
      message: fatal.message,
    });
  } finally {
    releaseMemoryCap();
  }
}

self.onmessage = (event: MessageEvent<WorkerInbound>) => {
  const message = event.data;
  if (message.type === 'init') {
    void initialize(message.pyodideIndexURL);
    return;
  }
  if (message.type === 'run') {
    void runSubmission(message.runId, message.code, message.problem);
  }
};
