import AsyncStorage from '@react-native-async-storage/async-storage';
import type { LanguageSetting } from './i18n';

export type Settings = {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
  autoStart: boolean;
  language: LanguageSetting;
  dailyGoal: number;
  weeklyGoal: number;
  monthlyGoal: number;
};

export const DEFAULT_SETTINGS: Settings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakInterval: 4,
  autoStart: false,
  language: 'auto',
  dailyGoal: 6,
  weeklyGoal: 30,
  monthlyGoal: 120,
};

const SETTINGS_KEY = 'pomodoro.settings';
const HISTORY_KEY = 'pomodoro.history';
const LEGACY_STATS_KEY = 'pomodoro.stats'; // { date: 'Y-M-D', completed } from v1

/** Completed focus sessions per local day, keyed 'YYYY-MM-DD'. */
export type History = Record<string, number>;

const KEEP_DAYS = 400;

export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export async function loadSettings(): Promise<Settings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {}
}

export async function loadHistory(): Promise<History> {
  try {
    const raw = await AsyncStorage.getItem(HISTORY_KEY);
    if (raw) return JSON.parse(raw);
    // Migrate the single "today" counter kept by the first version.
    const legacy = await AsyncStorage.getItem(LEGACY_STATS_KEY);
    if (legacy) {
      const { date, completed } = JSON.parse(legacy) as { date: string; completed: number };
      const [y, m, d] = date.split('-').map(Number);
      if (y && m && d && completed > 0) return { [dayKey(new Date(y, m - 1, d))]: completed };
    }
  } catch {}
  return {};
}

export async function saveHistory(history: History): Promise<void> {
  try {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - KEEP_DAYS);
    const oldest = dayKey(cutoff);
    const kept = Object.fromEntries(Object.entries(history).filter(([k]) => k >= oldest));
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(kept));
  } catch {}
}

const BADGES_KEY = 'pomodoro.badges';

/** Streak badges earned so far (in days). Kept even if the daily goal is raised later. */
export async function loadBadges(): Promise<number[]> {
  try {
    const raw = await AsyncStorage.getItem(BADGES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveBadges(badges: number[]): Promise<void> {
  try {
    await AsyncStorage.setItem(BADGES_KEY, JSON.stringify(badges));
  } catch {}
}

const PROFILE_KEY = 'pomodoro.profile';
const CHALLENGE_KEY = 'pomodoro.challenge';

/** The local user as seen by challenge friends. */
export type Profile = { id: string; name: string };

export async function loadProfile(): Promise<Profile | null> {
  try {
    const raw = await AsyncStorage.getItem(PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function saveProfile(profile: Profile): Promise<void> {
  try {
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {}
}

export async function loadChallenge<T>(): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(CHALLENGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function saveChallenge<T>(challenge: T | null): Promise<void> {
  try {
    if (challenge) await AsyncStorage.setItem(CHALLENGE_KEY, JSON.stringify(challenge));
    else await AsyncStorage.removeItem(CHALLENGE_KEY);
  } catch {}
}
