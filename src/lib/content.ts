import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename, extname, join, relative, sep } from 'node:path';
import matter from 'gray-matter';
import { renderMarkdown } from './markdown';
import type {
  ProblemData,
  ProblemMode,
  ProblemSummary,
  SolutionDoc,
  TestCase,
} from './types';

const CONTENT_ROOT = join(process.cwd(), 'content', 'raw');

interface Frontmatter {
  /** Immutable problem identifier. Required; never change it when editing. */
  id?: string;
  title?: string;
  subtitle?: string;
  difficulty?: number;
  tags?: string[] | string;
  mode?: string;
  entry?: string;
  slug?: string;
  order?: number;
  'time-limit'?: number;
  'memory-limit'?: number;
}

function asString(value: unknown): string | undefined {
  return typeof value === 'string' ? value.trim() : undefined;
}

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String).map((item) => item.trim()).filter(Boolean);
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function naturalCompare(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

async function walkTestcases(dir: string, baseDir = dir): Promise<TestCase[]> {
  if (!existsSync(dir)) return [];
  const entries = await readdir(dir, { withFileTypes: true });
  const tests: TestCase[] = [];

  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const absolute = join(dir, entry.name);
    if (entry.isDirectory()) {
      tests.push(...(await walkTestcases(absolute, baseDir)));
      continue;
    }
    if (!entry.isFile() || extname(entry.name).toLowerCase() !== '.py') continue;

    const relPath = relative(baseDir, absolute).split(sep).join('/');
    const name = relPath.slice(0, -3);
    const segments = name.split('/');
    // Files directly in testcases/ are individual subtasks; files in a
    // directory belong to one subtask named after that directory.
    const subtask = segments.length > 1 ? segments.slice(0, -1).join('/') : null;

    tests.push({
      name,
      subtask,
      source: await readFile(absolute, 'utf8'),
    });
  }

  return tests.sort((a, b) => naturalCompare(a.name, b.name));
}

function inferMode(frontmatter: Frontmatter, tests: TestCase[]): ProblemMode {
  const declared = asString(frontmatter.mode)?.toLowerCase();
  if (declared === 'stdin' || declared === 'function') return declared;
  if (declared) {
    throw new Error(`Unknown mode "${declared}" (expected "stdin" or "function")`);
  }

  // A testcase that defines `input`/`output` belongs to the function API.
  const looksFunctional = tests.some((test) =>
    /^\s*(?:input|output)\s*=/m.test(test.source),
  );
  return looksFunctional ? 'function' : 'stdin';
}

function inferEntry(stub: string, frontmatter: Frontmatter): string | undefined {
  const declared = asString(frontmatter.entry);
  if (declared) return declared;
  return stub.match(/^\s*def\s+([A-Za-z_]\w*)\s*\(/m)?.[1];
}

async function listSolutionFiles(solutionsDir: string): Promise<string[]> {
  if (!existsSync(solutionsDir)) return [];

  return (await readdir(solutionsDir, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && extname(entry.name).toLowerCase() === '.md')
    .map((entry) => entry.name)
    .sort(naturalCompare);
}

async function loadSolutions(
  problemDir: string,
  solutionsDir: string,
  files: string[],
): Promise<SolutionDoc[]> {
  const solutions: SolutionDoc[] = [];
  for (const file of files) {
    const source = await readFile(join(solutionsDir, file), 'utf8');
    const parsed = matter(source);
    const slug = basename(file, extname(file));
    const title = asString(parsed.data.title) || slug.replaceAll(/[-_]/g, ' ');
    solutions.push({
      slug,
      title,
      html: await renderMarkdown(parsed.content, problemDir),
    });
  }
  return solutions;
}

interface ProblemMeta {
  dirName: string;
  problemDir: string;
  body: string;
  frontmatter: Frontmatter;
  stub: string;
  tests: TestCase[];
  mode: ProblemMode;
  entry?: string;
  solutionFiles: string[];
  grader: string | null;
}

/**
 * Read and validate everything except the rendered Markdown. The index only
 * needs summaries, so this keeps it from highlighting every statement and
 * editorial in the build just to throw the HTML away.
 */
async function readProblemMeta(dirName: string): Promise<ProblemMeta> {
  const problemDir = join(CONTENT_ROOT, dirName);
  const textPath = join(problemDir, 'text.md');
  const stubPath = join(problemDir, 'stub.py');

  if (!existsSync(textPath)) {
    throw new Error(`[judge] ${dirName}: missing text.md`);
  }
  if (!existsSync(stubPath)) {
    throw new Error(`[judge] ${dirName}: missing stub.py`);
  }

  const rawText = await readFile(textPath, 'utf8');
  const parsed = matter(rawText);
  const frontmatter = parsed.data as Frontmatter;

  if (!asString(frontmatter.id)) {
    throw new Error(
      `[judge] ${dirName}: missing immutable "id" in text.md frontmatter.`,
    );
  }

  const stub = await readFile(stubPath, 'utf8');
  if (!stub.trim()) {
    throw new Error(
      `[judge] ${dirName}: stub.py is empty. It must contain the placeholder code shown to students.`,
    );
  }

  const tests = await walkTestcases(join(problemDir, 'testcases'));
  if (tests.length === 0) {
    throw new Error(
      `[judge] ${dirName}: no testcases found. Add .py files under testcases/ (optionally in subtask folders).`,
    );
  }

  const mode = inferMode(frontmatter, tests);
  const entry = inferEntry(stub, frontmatter);
  if (mode === 'function' && !entry) {
    throw new Error(
      `[judge] ${dirName}: function problems need a function in stub.py (or an "entry" frontmatter field).`,
    );
  }

  const graderPath = join(problemDir, 'grader.py');
  const grader = existsSync(graderPath) ? await readFile(graderPath, 'utf8') : null;
  if (grader !== null && !grader.trim()) {
    throw new Error(`[judge] ${dirName}: grader.py exists but is empty.`);
  }

  return {
    dirName,
    problemDir,
    body: parsed.content,
    frontmatter,
    stub,
    tests,
    mode,
    entry,
    solutionFiles: await listSolutionFiles(join(problemDir, 'solutions')),
    grader,
  };
}

function toSummary(meta: ProblemMeta): ProblemSummary {
  const subtaskNames = new Set<string>();
  for (const test of meta.tests) {
    subtaskNames.add(test.subtask ?? `test ${test.name}`);
  }

  const slug = asString(meta.frontmatter.slug) || meta.dirName;
  const timeLimitMs = Math.max(100, Number(meta.frontmatter['time-limit'] ?? 2000));
  const memoryLimitMb = Math.max(16, Number(meta.frontmatter['memory-limit'] ?? 128));
  const version = createHash('sha256')
    .update(
      JSON.stringify({
        driverVersion: 1,
        mode: meta.mode,
        entry: meta.entry ?? null,
        timeLimitMs,
        memoryLimitMb,
        grader: meta.grader,
        tests: meta.tests.map((test) => ({
          name: test.name,
          subtask: test.subtask,
          source: test.source,
        })),
      }),
    )
    .digest('hex')
    .slice(0, 16);

  return {
    id: asString(meta.frontmatter.id) as string,
    version,
    slug,
    title: asString(meta.frontmatter.title) || meta.dirName,
    subtitle: asString(meta.frontmatter.subtitle),
    difficulty: Math.min(5, Math.max(0, Number(meta.frontmatter.difficulty ?? 1))),
    timeLimitMs,
    memoryLimitMb,
    tags: asStringArray(meta.frontmatter.tags),
    mode: meta.mode,
    subtaskCount: subtaskNames.size,
    testCount: meta.tests.length,
    hasSolutions: meta.solutionFiles.length > 0,
    hasCustomGrader: meta.grader !== null,
  };
}

async function loadProblem(dirName: string): Promise<ProblemData> {
  const meta = await readProblemMeta(dirName);
  const statementHtml = await renderMarkdown(meta.body, `/content/raw/${dirName}`);
  const solutions = await loadSolutions(
    `/content/raw/${dirName}`,
    join(meta.problemDir, 'solutions'),
    meta.solutionFiles,
  );

  return {
    ...toSummary(meta),
    entry: meta.entry,
    stub: meta.stub,
    statementHtml,
    solutions,
    grader: meta.grader,
    tests: meta.tests,
  };
}

async function listProblemDirs(): Promise<string[]> {
  if (!existsSync(CONTENT_ROOT)) {
    throw new Error(`[judge] content directory not found: ${CONTENT_ROOT}`);
  }

  const entries = await readdir(CONTENT_ROOT, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_') && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort(naturalCompare);
}

function assertUniqueProblems(
  problems: Pick<ProblemSummary, 'id' | 'slug' | 'title'>[],
): void {
  const seenSlugs = new Map<string, string>();
  const seenIds = new Map<string, string>();

  for (const problem of problems) {
    const previousSlug = seenSlugs.get(problem.slug);
    if (previousSlug) {
      throw new Error(
        `[judge] duplicate problem slug "${problem.slug}" (${previousSlug} and ${problem.title}). Set a different "slug" in text.md.`,
      );
    }
    seenSlugs.set(problem.slug, problem.title);

    const previousId = seenIds.get(problem.id);
    if (previousId) {
      throw new Error(
        `[judge] duplicate immutable problem id "${problem.id}" (${previousId} and ${problem.title}).`,
      );
    }
    seenIds.set(problem.id, problem.title);
  }
}

export async function loadProblemSummaries(): Promise<ProblemSummary[]> {
  const dirs = await listProblemDirs();
  const summaries = await Promise.all(dirs.map(async (dir) => toSummary(await readProblemMeta(dir))));
  assertUniqueProblems(summaries);
  return summaries.sort((a, b) => naturalCompare(a.title, b.title));
}

export async function loadProblems(): Promise<ProblemData[]> {
  const dirs = await listProblemDirs();
  const problems = await Promise.all(dirs.map(loadProblem));
  assertUniqueProblems(problems);
  return problems.sort((a, b) => naturalCompare(a.title, b.title));
}

export function summarize(problem: ProblemData): ProblemSummary {
  const {
    id,
    version,
    slug,
    title,
    subtitle,
    difficulty,
    timeLimitMs,
    memoryLimitMb,
    tags,
    mode,
    subtaskCount,
    testCount,
    hasSolutions,
    hasCustomGrader,
  } = problem;
  return {
    id,
    version,
    slug,
    title,
    subtitle,
    difficulty,
    timeLimitMs,
    memoryLimitMb,
    tags,
    mode,
    subtaskCount,
    testCount,
    hasSolutions,
    hasCustomGrader,
  };
}
