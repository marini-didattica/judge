import type { ProblemMode, TestCase, TestResult, Verdict } from './types';

/** Maximum number of characters a submission may write to stdout. */
export const OUTPUT_LIMIT_CHARS = 1_000_000;

/** Extra wall-clock grace before the supervisor kills a test. */
export const TIME_LIMIT_GRACE_MS = 750;

export interface WorkerTestCase {
  name: string;
  subtask: string | null;
  source: string;
}

export interface WorkerProblem {
  mode: ProblemMode;
  entry?: string;
  grader: string | null;
  tests: WorkerTestCase[];
  timeLimitMs: number;
  memoryLimitMb: number;
}

export type WorkerInbound =
  | { type: 'init'; pyodideIndexURL: string }
  | { type: 'run'; runId: number; code: string; problem: WorkerProblem };

export interface WorkerTestPayload {
  verdict: Exclude<Verdict, 'skipped'>;
  message?: string;
  input?: string;
  stdout?: string;
  expectedStdout?: string;
  output?: string;
  expectedOutput?: string;
  timeMs: number;
  memoryMb?: number;
}

export type WorkerOutbound =
  | { type: 'ready'; pyodideVersion: string }
  | { type: 'init-error'; message: string }
  | { type: 'compile-start'; runId: number }
  | { type: 'compile-result'; runId: number; ok: boolean; message?: string }
  | { type: 'test-start'; runId: number; index: number; name: string }
  | { type: 'test-result'; runId: number; index: number; result: WorkerTestPayload }
  | { type: 'run-done'; runId: number }
  | {
      type: 'fatal';
      runId: number;
      index: number;
      verdict: Extract<Verdict, 'memory_limit' | 'output_limit' | 'runtime_error' | 'time_limit'>;
      message: string;
    };

export function toWorkerTestCase(test: TestCase): WorkerTestCase {
  return { name: test.name, subtask: test.subtask, source: test.source };
}

export type { TestResult };
