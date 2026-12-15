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
    badge: 'border-success/30 bg-success/10 text-success',
    bar: 'bg-success',
    dot: 'bg-success',
    text: 'text-success',
  },
  accent: {
    badge: 'border-accent/30 bg-accent/10 text-accent',
    bar: 'bg-accent',
    dot: 'bg-accent',
    text: 'text-accent',
  },
  warning: {
    badge: 'border-warning/40 bg-warning/10 text-warning',
    bar: 'bg-warning',
    dot: 'bg-warning',
    text: 'text-warning',
  },
  error: {
    badge: 'border-error/30 bg-error/10 text-error',
    bar: 'bg-error',
    dot: 'bg-error',
    text: 'text-error',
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
