import { withBase } from '../utils/base';

export type SessionMode = 'none' | 'student';

export interface StudentProfile {
  slug: string;
  name: string;
  className: string;
}

export interface ProblemProgress {
  id: string;
  slug: string;
  title: string;
  bestScore: number;
  bestMaxScore: number;
  percent: number;
  attempts: number;
  lastSubmittedAt: number;
  hasOldTestSet: boolean;
}

export interface SubmissionRecord {
  id: number;
  problemId: string | null;
  problemSlug: string;
  problemTitle: string;
  problemVersion: string | null;
  currentVersion: string | null;
  isOldTestSet: boolean;
  score: number;
  maxScore: number;
  percent: number;
  passed: number;
  total: number;
  durationMs: number;
  compileError: string | null;
  createdAt: number;
}

export interface ContestSubmissionPayload {
  problemId: string;
  code: string;
  score: number;
  maxScore: number;
  passed: number;
  total: number;
  durationMs: number;
  compileError?: string | null;
}

export interface SaveSubmissionPayload {
  problemSlug: string;
  problemTitle: string;
  code: string;
  score: number;
  maxScore: number;
  passed: number;
  total: number;
  durationMs: number;
  compileError?: string | null;
}

export const sessionState = $state({
  loaded: false,
  mode: 'none' as SessionMode,
  student: null as StudentProfile | null,
  problems: [] as ProblemProgress[],
  revision: 0,
  error: false,
});

let loadingPromise: Promise<void> | null = null;

export async function loadProfile(force = false): Promise<void> {
  if (sessionState.loaded && !force) return;
  if (loadingPromise && !force) return loadingPromise;

  loadingPromise = (async () => {
    try {
      const response = await fetch(withBase('/api/profile'), {
        headers: { Accept: 'application/json' },
        credentials: 'same-origin',
      });

      if (!response.ok) throw new Error(`Profile request failed: ${response.status}`);

      const data = (await response.json()) as {
        mode?: SessionMode;
        student?: StudentProfile | null;
        problems?: ProblemProgress[];
      };

      sessionState.mode = data.mode === 'student' ? 'student' : 'none';
      sessionState.student = data.student ?? null;
      sessionState.problems = Array.isArray(data.problems) ? data.problems : [];
      sessionState.error = false;
    } catch {
      sessionState.mode = 'none';
      sessionState.student = null;
      sessionState.problems = [];
      sessionState.error = true;
    } finally {
      sessionState.loaded = true;
      loadingPromise = null;
    }
  })();

  return loadingPromise;
}

export async function refreshProfile(): Promise<void> {
  await loadProfile(true);
}

export async function fetchProblemSubmissions(
  problemSlug: string,
): Promise<SubmissionRecord[]> {
  const response = await fetch(
    withBase(`/api/submissions?problem=${encodeURIComponent(problemSlug)}`),
    {
      headers: { Accept: 'application/json' },
      credentials: 'same-origin',
    },
  );

  if (!response.ok) throw new Error(`Submissions request failed: ${response.status}`);

  const data = (await response.json()) as { submissions?: SubmissionRecord[] };
  return Array.isArray(data.submissions) ? data.submissions : [];
}

export async function saveSubmission(
  payload: SaveSubmissionPayload,
): Promise<SubmissionRecord | null> {
  try {
    const response = await fetch(withBase('/api/submissions'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      credentials: 'same-origin',
      body: JSON.stringify(payload),
    });

    if (!response.ok) return null;

    const data = (await response.json()) as { submission?: SubmissionRecord };
    sessionState.revision += 1;

    if (sessionState.mode === 'student') {
      await refreshProfile();
    }

    return data.submission ?? null;
  } catch {
    return null;
  }
}

export async function saveContestSubmission(
  contestSlug: string,
  payload: ContestSubmissionPayload,
): Promise<boolean> {
  try {
    const response = await fetch(
      withBase(`/api/contests/${encodeURIComponent(contestSlug)}/submissions`),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload),
      },
    );
    return response.ok;
  } catch {
    return false;
  }
}

export function progressForProblem(slug: string): ProblemProgress | undefined {
  return sessionState.problems.find((problem) => problem.slug === slug);
}
