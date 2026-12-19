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
