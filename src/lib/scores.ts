export type ScoreBand = 'success' | 'accent' | 'warning' | 'error';

export function scoreBand(percent: number): ScoreBand {
  if (percent >= 100) return 'success';
  if (percent >= 70) return 'accent';
  if (percent >= 40) return 'warning';
  return 'error';
}

export interface ScoreBandStyles {
  badge: string;
  bar: string;
  dot: string;
  text: string;
}

export const scoreBandStyles: Record<ScoreBand, ScoreBandStyles> = {
  success: {
    badge: 'is-ok',
    bar: 'is-ok',
    dot: 'is-ok',
    text: 'jp-text-ok',
  },
  accent: {
    badge: 'is-info',
    bar: 'is-info',
    dot: 'is-info',
    text: 'jp-text-info',
  },
  warning: {
    badge: 'is-warn',
    bar: 'is-warn',
    dot: 'is-warn',
    text: 'jp-text-warn',
  },
  error: {
    badge: 'is-bad',
    bar: 'is-bad',
    dot: 'is-bad',
    text: 'jp-text-bad',
  },
};

export function percentOf(score: number, maxScore: number): number {
  if (!Number.isFinite(score) || !Number.isFinite(maxScore) || maxScore <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((score / maxScore) * 100)));
}

const dateFormatter = new Intl.DateTimeFormat('it-IT', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatSubmissionDate(timestamp: number): string {
  return dateFormatter.format(new Date(timestamp));
}
