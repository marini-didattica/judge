import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadProblemSummaries } from './content';
import type {
  ContestProblemConfig,
  ContestTeam,
  ResolvedContest,
  ResolvedContestProblem,
} from './contest-types';

const CONTESTS_ROOT = join(process.cwd(), 'content', 'contests');
const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,99}$/;
const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/;
const TEAM_CODE_PATTERN = /^[A-Z0-9]{6,12}$/;

function fail(file: string, message: string): never {
  throw new Error(`[contests] ${file}: ${message}`);
}

function stringField(
  file: string,
  value: unknown,
  field: string,
  options: { allowEmpty?: boolean } = {},
): string {
  if (typeof value !== 'string' || (!options.allowEmpty && !value.trim())) {
    fail(file, `"${field}" deve essere una stringa non vuota.`);
  }
  return value.trim();
}

function parseDate(file: string, value: unknown, field: string): number {
  const text = stringField(file, value, field);
  const parsed = Date.parse(text);
  if (!Number.isFinite(parsed)) {
    fail(file, `"${field}" non è una data ISO valida.`);
  }
  return parsed;
}

function integerField(file: string, value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 100000) {
    fail(file, `"${field}" deve essere un intero positivo.`);
  }
  return value;
}

interface ProblemSummaryForContest {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  difficulty: number;
  version: string;
  tags: string[];
  mode: 'stdin' | 'function';
  timeLimitMs: number;
  memoryLimitMb: number;
  testCount: number;
  subtaskCount: number;
  hasSolutions: boolean;
  hasCustomGrader: boolean;
}

function parseProblems(
  file: string,
  value: unknown,
  problemsById: Map<string, ProblemSummaryForContest>,
): ResolvedContestProblem[] {
  if (!Array.isArray(value) || value.length === 0) {
    fail(file, '"problems" deve essere un array non vuoto.');
  }

  const seenIds = new Set<string>();
  const seenLabels = new Set<string>();

  return value.map((item, index) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      fail(file, `problems[${index}] deve essere un oggetto.`);
    }
    const raw = item as Record<string, unknown>;
    const problemId = stringField(file, raw.problemId, `problems[${index}].problemId`);
    if (!ID_PATTERN.test(problemId)) {
      fail(file, `problems[${index}].problemId non valido.`);
    }
    if (seenIds.has(problemId)) {
      fail(file, `problema duplicato nella gara: "${problemId}".`);
    }
    seenIds.add(problemId);

    const label =
      raw.label === undefined
        ? String.fromCharCode(65 + index)
        : stringField(file, raw.label, `problems[${index}].label`).toUpperCase();
    if (!/^[A-Z0-9]{1,8}$/.test(label)) {
      fail(file, `problems[${index}].label non valido.`);
    }
    if (seenLabels.has(label)) {
      fail(file, `etichetta problema duplicata nella gara: "${label}".`);
    }
    seenLabels.add(label);

    const points =
      raw.points === undefined ? 100 : integerField(file, raw.points, `problems[${index}].points`);
    const summary = problemsById.get(problemId);
    if (!summary) {
      fail(file, `problems[${index}].problemId "${problemId}" non esiste nel catalogo problemi.`);
    }

    return {
      problemId,
      label,
      points,
      ...summary,
    } as ResolvedContestProblem;
  });
}

function parseTeams(file: string, value: unknown): ContestTeam[] {
  if (!Array.isArray(value) || value.length === 0) {
    fail(file, '"teams" deve essere un array non vuoto.');
  }

  const seenIds = new Set<string>();
  const seenCodes = new Set<string>();

  return value.map((item, index) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      fail(file, `teams[${index}] deve essere un oggetto.`);
    }
    const raw = item as Record<string, unknown>;
    const id = stringField(file, raw.id, `teams[${index}].id`);
    if (!ID_PATTERN.test(id) || seenIds.has(id)) {
      fail(file, `teams[${index}].id non valido o duplicato.`);
    }
    seenIds.add(id);

    const name = stringField(file, raw.name, `teams[${index}].name`);
    let members: string[] = [];
    if (raw.members !== undefined) {
      if (!Array.isArray(raw.members)) {
        fail(file, `teams[${index}].members deve essere un array di stringhe.`);
      }
      members = raw.members.map((member, memberIndex) => {
        if (typeof member !== 'string' || !member.trim()) {
          fail(file, `teams[${index}].members[${memberIndex}] deve essere una stringa non vuota.`);
        }
        return member.trim().slice(0, 120);
      });
    }
    const code = stringField(file, raw.code, `teams[${index}].code`).toUpperCase();
    if (!TEAM_CODE_PATTERN.test(code)) {
      fail(file, `teams[${index}].code deve avere 6-12 caratteri A-Z/0-9.`);
    }
    if (seenCodes.has(code)) {
      fail(file, `codice squadra duplicato nella gara: "${code.slice(0, 2)}***".`);
    }
    seenCodes.add(code);

    return { id, name, code, members };
  });
}

export async function loadContests(): Promise<ResolvedContest[]> {
  if (!existsSync(CONTESTS_ROOT)) return [];

  const entries = (await readdir(CONTESTS_ROOT, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
    .map((entry) => entry.name)
    .sort();

  if (entries.length === 0) return [];

  const problems = await loadProblemSummaries();
  const problemsById = new Map<string, ProblemSummaryForContest>(
    problems.map((problem) => [problem.id, problem as ProblemSummaryForContest]),
  );
  const contests: ResolvedContest[] = [];
  const seenIds = new Map<string, string>();
  const seenSlugs = new Map<string, string>();

  for (const fileName of entries) {
    const file = fileName;
    let parsed: unknown;
    try {
      parsed = JSON.parse(await readFile(join(CONTESTS_ROOT, fileName), 'utf8'));
    } catch (error) {
      fail(file, `JSON non valido (${(error as Error).message}).`);
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      fail(file, 'deve contenere un oggetto JSON.');
    }
    const raw = parsed as Record<string, unknown>;
    const id = stringField(file, raw.id, 'id');
    if (!ID_PATTERN.test(id)) fail(file, '"id" non valido.');
    if (seenIds.has(id)) fail(file, `id già usato da ${seenIds.get(id)}.`);
    seenIds.set(id, file);

    const slug = stringField(file, raw.slug, 'slug');
    if (!SLUG_PATTERN.test(slug)) fail(file, '"slug" non valido.');
    if (seenSlugs.has(slug)) fail(file, `slug già usato da ${seenSlugs.get(slug)}.`);
    seenSlugs.set(slug, file);

    const title = stringField(file, raw.title, 'title');
    const description = stringField(file, raw.description ?? '', 'description', {
      allowEmpty: true,
    });
    const startsAt = stringField(file, raw.startsAt, 'startsAt');
    const endsAt = stringField(file, raw.endsAt, 'endsAt');
    const startMs = parseDate(file, startsAt, 'startsAt');
    const endMs = parseDate(file, endsAt, 'endsAt');

    if (endMs <= startMs) {
      fail(file, '"endsAt" deve essere successivo a "startsAt".');
    }

    contests.push({
      id,
      slug,
      title,
      description,
      startsAt,
      endsAt,
      problems: parseProblems(file, raw.problems, problemsById),
      teams: parseTeams(file, raw.teams),
    });
  }

  return contests.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export function contestStatus(
  contest: Pick<ResolvedContest, 'startsAt' | 'endsAt'>,
  now = Date.now(),
): 'upcoming' | 'active' | 'ended' {
  const start = Date.parse(contest.startsAt);
  const end = Date.parse(contest.endsAt);
  if (now < start) return 'upcoming';
  if (now >= end) return 'ended';
  return 'active';
}
