export type ProblemMode = 'stdin' | 'function';

/** One `<name>.py` testcase, already read from disk. */
export interface TestCase {
  /** Unique name inside the problem, e.g. "1" or "subtask1/2". */
  name: string;
  /** Folder-derived subtask name; `null` means the testcase is its own subtask. */
  subtask: string | null;
  /** Python source of the testcase file. */
  source: string;
}

export interface SolutionDoc {
  /** File name without extension, used as a stable anchor. */
  slug: string;
  title: string;
  html: string;
}

export interface ProblemSummary {
  /** Immutable problem identifier; never changes even if the slug changes. */
  id: string;
  /** Hash of the judging-relevant content (tests, grader, limits). */
  version: string;
  slug: string;
  title: string;
  subtitle?: string;
  difficulty: number;
  timeLimitMs: number;
  memoryLimitMb: number;
  tags: string[];
  mode: ProblemMode;
  /** Number of subtasks (a root testcase counts as one). */
  subtaskCount: number;
  /** Number of testcase files. */
  testCount: number;
  hasSolutions: boolean;
  hasCustomGrader: boolean;
}

export interface ProblemData extends ProblemSummary {
  entry?: string;
  stub: string;
  statementHtml: string;
  solutions: SolutionDoc[];
  /** Source of grader.py, or null for the default grader. */
  grader: string | null;
  tests: TestCase[];
}

export type Verdict =
  | 'accepted'
  | 'wrong_answer'
  | 'runtime_error'
  | 'time_limit'
  | 'memory_limit'
  | 'output_limit'
  | 'judge_error'
  | 'skipped';

export interface TestResult {
  name: string;
  subtask: string | null;
  verdict: Verdict;
  timeMs: number;
  /** Short human-readable message (exception, grader note, ...). */
  message?: string;
  /** Testcase input: stdin text or repr() of the function arguments. */
  input?: string;
  /** Truncated stdout produced by the submission. */
  stdout?: string;
  /** Truncated expected stdout (stdin problems). */
  expectedStdout?: string;
  /** Truncated repr() of the returned value (function problems). */
  output?: string;
  /** Truncated repr() of the expected value (function problems). */
  expectedOutput?: string;
  memoryMb?: number;
}

export interface SubtaskResult {
  name: string;
  passed: boolean;
  points: number;
  maxPoints: number;
  tests: TestResult[];
}

export interface RunSummary {
  results: TestResult[];
  subtasks: SubtaskResult[];
  score: number;
  maxScore: number;
  passed: number;
  total: number;
  /** Set when the whole run was aborted (TLE, memory, init failure). */
  fatal?: string;
  /** Syntax/compile error reported before any test ran. */
  compileError?: string;
  durationMs: number;
}
