import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import * as Haptics from 'expo-haptics';
import { t } from './i18n';
import { cancelEndNotification, scheduleEndNotification } from './notifications';
import { badgesFor, bestStreak, computeProgress } from './goals';
import {
  dayKey,
  DEFAULT_SETTINGS,
  History,
  loadBadges,
  loadHistory,
  loadSettings,
  saveBadges,
  saveHistory,
  saveSettings,
  Settings,
} from './storage';

export type Mode = 'focus' | 'shortBreak' | 'longBreak';

export function durationMs(mode: Mode, s: Settings): number {
  const minutes =
    mode === 'focus' ? s.focusMinutes : mode === 'shortBreak' ? s.shortBreakMinutes : s.longBreakMinutes;
  return minutes * 60 * 1000;
}

export function usePomodoro() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [mode, setMode] = useState<Mode>('focus');
  const [remaining, setRemaining] = useState(durationMs('focus', DEFAULT_SETTINGS));
  const [running, setRunning] = useState(false);
  const [cycleCount, setCycleCount] = useState(0); // focus sessions completed in the current cycle
  const [history, setHistory] = useState<History>({});
  const [badges, setBadges] = useState<number[]>([]);
  // Short message shown on the main screen after a milestone.
  const [celebration, setCelebration] = useState<{ kind: 'goal' } | { kind: 'badge'; days: number } | null>(
    null,
  );
  const endAt = useRef<number | null>(null);

  useEffect(() => {
    Promise.all([loadSettings(), loadHistory(), loadBadges()]).then(([s, h, b]) => {
      setSettings(s);
      setRemaining(durationMs('focus', s));
      setHistory(h);
      // Also award badges for streaks recorded before badges existed.
      const all = [...new Set([...b, ...badgesFor(bestStreak(h, s.dailyGoal))])].sort((x, y) => x - y);
      setBadges(all);
      if (all.length !== b.length) saveBadges(all);
    });
  }, []);

  const start = useCallback((ms: number, nextMode: Mode) => {
    endAt.current = Date.now() + ms;
    setRunning(true);
    const isFocus = nextMode === 'focus';
    scheduleEndNotification(
      ms / 1000,
      isFocus ? t('breakTitle') : t('focusTitle'),
      isFocus ? t('focusDone') : t('breakDone'),
    );
  }, []);

  const finishSession = useCallback((counted = true) => {
    endAt.current = null;
    setRunning(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});

    let next: Mode = 'focus';
    if (mode === 'focus') {
      const newCycle = cycleCount + 1;
      if (counted) {
        const key = dayKey(new Date());
        const newToday = (history[key] ?? 0) + 1;
        const newHistory = { ...history, [key]: newToday };
        setHistory(newHistory);
        saveHistory(newHistory);
        if (newToday === settings.dailyGoal) {
          const earned = badgesFor(computeProgress(newHistory, settings.dailyGoal).streak).filter(
            (d) => !badges.includes(d),
          );
          if (earned.length) {
            const all = [...badges, ...earned].sort((x, y) => x - y);
            setBadges(all);
            saveBadges(all);
            setCelebration({ kind: 'badge', days: earned[earned.length - 1] });
          } else {
            setCelebration({ kind: 'goal' });
          }
        }
      }
      if (newCycle >= settings.longBreakInterval) {
        next = 'longBreak';
        setCycleCount(0);
      } else {
        next = 'shortBreak';
        setCycleCount(newCycle);
      }
    }
    const ms = durationMs(next, settings);
    setMode(next);
    setRemaining(ms);
    if (settings.autoStart) start(ms, next);
  }, [mode, cycleCount, history, badges, settings, start]);

  // Tick. Time is derived from a wall-clock end timestamp, so it stays correct
  // when the app is backgrounded and resumed.
  useEffect(() => {
    if (!running) return;
    const tick = () => {
      if (endAt.current === null) return;
      const left = endAt.current - Date.now();
      if (left <= 0) finishSession();
      else setRemaining(left);
    };
    tick();
    const id = setInterval(tick, 250);
    const sub = AppState.addEventListener('change', (state) => state === 'active' && tick());
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [running, finishSession]);

  const toggle = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    if (running) {
      endAt.current = null;
      setRunning(false);
      cancelEndNotification();
    } else {
      start(remaining, mode);
    }
  }, [running, remaining, mode, start]);

  const reset = useCallback(() => {
    endAt.current = null;
    setRunning(false);
    cancelEndNotification();
    setRemaining(durationMs(mode, settings));
  }, [mode, settings]);

  const selectMode = useCallback(
    (m: Mode) => {
      Haptics.selectionAsync().catch(() => {});
      endAt.current = null;
      setRunning(false);
      cancelEndNotification();
      setMode(m);
      setRemaining(durationMs(m, settings));
    },
    [settings],
  );

  const skip = useCallback(() => {
    cancelEndNotification();
    finishSession(false);
  }, [finishSession]);

  const updateSettings = useCallback(
    (s: Settings) => {
      setSettings(s);
      saveSettings(s);
      // Changing only the language must not reset a paused timer.
      if (!running && durationMs(mode, s) !== durationMs(mode, settings)) setRemaining(durationMs(mode, s));
    },
    [running, mode, settings],
  );

  // Hide the milestone banner after a few seconds.
  useEffect(() => {
    if (!celebration) return;
    const id = setTimeout(() => setCelebration(null), 6000);
    return () => clearTimeout(id);
  }, [celebration]);

  return {
    settings,
    mode,
    remaining,
    total: durationMs(mode, settings),
    running,
    cycleCount,
    progress: computeProgress(history, settings.dailyGoal),
    history,
    badges,
    celebration,
    toggle,
    reset,
    skip,
    selectMode,
    updateSettings,
  };
}
