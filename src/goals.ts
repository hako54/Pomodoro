import { dayKey, History } from './storage';

export type Progress = {
  today: number;
  week: number;
  month: number;
  /** Consecutive days (ending today, or yesterday if today isn't done yet) that met the daily goal. */
  streak: number;
};

function sumDays(history: History, from: Date, to: Date): number {
  let total = 0;
  const d = new Date(from);
  while (d <= to) {
    total += history[dayKey(d)] ?? 0;
    d.setDate(d.getDate() + 1);
  }
  return total;
}

export function computeProgress(history: History, dailyGoal: number, now = new Date()): Progress {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // Weeks start on Monday.
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  let streak = 0;
  const d = new Date(today);
  if ((history[dayKey(d)] ?? 0) < dailyGoal) d.setDate(d.getDate() - 1);
  while ((history[dayKey(d)] ?? 0) >= dailyGoal && streak < 1000) {
    streak++;
    d.setDate(d.getDate() - 1);
  }

  return {
    today: history[dayKey(today)] ?? 0,
    week: sumDays(history, weekStart, today),
    month: sumDays(history, monthStart, today),
    streak,
  };
}

/** Longest run of consecutive days that met the daily goal. */
export function bestStreak(history: History, dailyGoal: number): number {
  const days = Object.keys(history)
    .filter((k) => history[k] >= dailyGoal)
    .sort();
  let best = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const k of days) {
    const [y, m, d] = k.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    const expected = prev ? new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + 1) : null;
    run = expected && dayKey(expected) === k ? run + 1 : 1;
    best = Math.max(best, run);
    prev = date;
  }
  return best;
}

export function totalCount(history: History): number {
  return Object.values(history).reduce((a, b) => a + b, 0);
}

/** Counts for the last `n` days, oldest first, ending today. */
export function lastDays(history: History, n: number, now = new Date()): { date: Date; count: number }[] {
  return Array.from({ length: n }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (n - 1 - i));
    return { date, count: history[dayKey(date)] ?? 0 };
  });
}

/** Streak badges, in days. */
export const BADGES = [
  { days: 3, icon: '🌱' },
  { days: 7, icon: '🔥' },
  { days: 14, icon: '⭐' },
  { days: 30, icon: '🏅' },
  { days: 60, icon: '🏆' },
  { days: 100, icon: '💎' },
  { days: 365, icon: '👑' },
] as const;

export function badgesFor(streak: number): number[] {
  return BADGES.filter((b) => streak >= b.days).map((b) => b.days);
}
