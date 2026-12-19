export type ContestStatus = 'upcoming' | 'active' | 'ended';

export interface ContestTeam {
  id: string;
  name: string;
  code: string;
  members: string[];
}

export interface ContestProblemConfig {
  problemId: string;
  label: string;
  points: number;
}

export interface ResolvedContestProblem extends ContestProblemConfig {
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

export interface ResolvedContest {
  id: string;
  slug: string;
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  problems: ResolvedContestProblem[];
  teams: ContestTeam[];
}

export interface ScoreboardCell {
  score: number;
  maxScore: number;
  percent: number;
  pointsEarned: number;
  attempts: number;
}

export interface ScoreboardTeam {
  id: string;
  name: string;
  total: number;
  problems: Record<string, ScoreboardCell | null>;
}

export interface ScoreboardResponse {
  contest: {
    id: string;
    slug: string;
    title: string;
    startsAt: string;
    endsAt: string;
  };
  problems: Array<{
    id: string;
    slug: string;
    title: string;
    label: string;
    points: number;
  }>;
  teams: ScoreboardTeam[];
  updatedAt: number;
}

export interface ContestSummaryProblem {
  id: string;
  slug: string;
  title: string;
  label: string;
  points: number;
  difficulty: number;
  teamsAttempted: number;
  solvedTeams: number;
  avgPercent: number;
}

export interface ContestProblemResultTeam {
  id: string;
  name: string;
  bestScore: number;
  bestMaxScore: number;
  percent: number;
  pointsEarned: number;
  attempts: number;
  lastSubmittedAt: number;
}

export interface ContestProblemResults {
  problem: {
    id: string;
    slug: string;
    title: string;
    label: string;
    points: number;
  };
  distribution: Array<{ label: string; count: number }>;
  teams: ContestProblemResultTeam[];
}
