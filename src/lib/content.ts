import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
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

async function loadSolutions(problemDir: string, solutionsDir: string): Promise<SolutionDoc[]> {
  if (!existsSync(solutionsDir)) return [];

  const files = (await readdir(solutionsDir, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && extname(entry.name).toLowerCase() === '.md')
    .map((entry) => entry.name)
    .sort(naturalCompare);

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

async function loadProblem(dirName: string): Promise<ProblemData> {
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

  const statementHtml = await renderMarkdown(parsed.content, `/content/raw/${dirName}`);
  const solutions = await loadSolutions(`/content/raw/${dirName}`, join(problemDir, 'solutions'));

  const subtaskNames = new Set<string>();
  for (const test of tests) {
    subtaskNames.add(test.subtask ?? `test ${test.name}`);
  }

  return {
    slug: asString(frontmatter.slug) || dirName,
    title: asString(frontmatter.title) || dirName,
    subtitle: asString(frontmatter.subtitle),
    difficulty: Math.min(5, Math.max(0, Number(frontmatter.difficulty ?? 1))),
    timeLimitMs: Math.max(100, Number(frontmatter['time-limit'] ?? 2000)),
    memoryLimitMb: Math.max(16, Number(frontmatter['memory-limit'] ?? 128)),
    tags: asStringArray(frontmatter.tags),
    mode,
    entry,
    stub,
    statementHtml,
    solutions,
    grader,
    tests,
    subtaskCount: subtaskNames.size,
    testCount: tests.length,
    hasSolutions: solutions.length > 0,
    hasCustomGrader: grader !== null,
  };
}

export async function loadProblems(): Promise<ProblemData[]> {
  if (!existsSync(CONTENT_ROOT)) {
    throw new Error(`[judge] content directory not found: ${CONTENT_ROOT}`);
  }

  const entries = await readdir(CONTENT_ROOT, { withFileTypes: true });
  const problemDirs = entries
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_') && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort(naturalCompare);

  const problems = await Promise.all(problemDirs.map(loadProblem));
  const seen = new Map<string, string>();
  for (const problem of problems) {
    const previous = seen.get(problem.slug);
    if (previous) {
      throw new Error(
        `[judge] duplicate problem slug "${problem.slug}" (${previous} and ${problem.title}). Set a different "slug" in text.md.`,
      );
    }
    seen.set(problem.slug, problem.title);
  }

  return problems.sort((a, b) => naturalCompare(a.title, b.title));
}

export function summarize(problem: ProblemData): ProblemSummary {
  const {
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
