import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useKeepAwake } from 'expo-keep-awake';
import { GoalRings } from './src/components/GoalRings';
import { ProgressRing } from './src/components/ProgressRing';
import { SettingsSheet } from './src/components/SettingsSheet';
import { ChallengeSheet } from './src/components/ChallengeSheet';
import { StatsSheet } from './src/components/StatsSheet';
import { setLanguage, t } from './src/i18n';
import { setupNotifications } from './src/notifications';
import { useChallenge } from './src/useChallenge';
import { Mode, usePomodoro } from './src/usePomodoro';

const COLORS: Record<Mode, string> = {
  focus: '#E5533D',
  shortBreak: '#2A9D8F',
  longBreak: '#3D6FD8',
};

const MODES: Mode[] = ['focus', 'shortBreak', 'longBreak'];

function formatTime(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function KeepAwake() {
  useKeepAwake();
  return null;
}

function PomodoroScreen() {
  const p = usePomodoro();
  // Apply the chosen language before anything below calls t().
  setLanguage(p.settings.language);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const ch = useChallenge();
  const [challengeOpen, setChallengeOpen] = useState(false);
  // An incoming challenge link opens the challenge sheet on top of everything else.
  const linkPending = !!ch.linkResult && ch.linkResult.kind !== 'own';
  const showChallenge = challengeOpen || linkPending;
  const closeChallenge = () => {
    setChallengeOpen(false);
    ch.clearLinkResult();
  };
  const { width, height } = useWindowDimensions();
  // Scale the whole layout up on tablets so it doesn't float tiny in the middle.
  const k = Math.min(Math.max(Math.min(width / 393, height / 852), 1), 1.8);
  const ringSize = Math.min(width - 64, 320 * k, height * 0.36);
  const color = COLORS[p.mode];

  useEffect(() => {
    setupNotifications();
  }, []);

  const startLabel = p.running ? t('pause') : p.remaining < p.total ? t('resume') : t('start');

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: color }]}>
      <StatusBar style="light" />
      {p.running && <KeepAwake />}

      <View style={styles.header}>
        <Text style={[styles.brand, { fontSize: 22 * k }]}>🍅 Pomodoro</Text>
        <View style={styles.headerButtons}>
          <Pressable accessibilityLabel={t('challenge')} hitSlop={12} onPress={() => setChallengeOpen(true)}>
            <Text style={[styles.icon, { fontSize: 24 * k }]}>🏁</Text>
          </Pressable>
          <Pressable accessibilityLabel={t('stats')} hitSlop={12} onPress={() => setStatsOpen(true)}>
            <Text style={[styles.icon, { fontSize: 24 * k }]}>📊</Text>
          </Pressable>
          <Pressable accessibilityLabel={t('settings')} hitSlop={12} onPress={() => setSettingsOpen(true)}>
            <Text style={[styles.icon, { fontSize: 28 * k }]}>⚙︎</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.tabs}>
        {MODES.map((m) => (
          <Pressable
            key={m}
            onPress={() => p.selectMode(m)}
            style={[
              styles.tab,
              { paddingVertical: 8 * k, paddingHorizontal: 12 * k },
              p.mode === m && styles.tabActive,
            ]}
          >
            <Text style={[styles.tabText, { fontSize: 14 * k }]} numberOfLines={1}>
              {t(m)}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={[styles.ringWrap, { width: ringSize, height: ringSize }]}>
        <ProgressRing
          size={ringSize}
          stroke={12}
          progress={1 - p.remaining / p.total}
          color="#fff"
          track="rgba(255,255,255,0.25)"
        />
        <Text style={[styles.time, { fontSize: 72 * k }]} accessibilityRole="timer">
          {formatTime(p.remaining)}
        </Text>
        <View style={styles.dots}>
          {Array.from({ length: p.settings.longBreakInterval }).map((_, i) => (
            <View key={i} style={[styles.dot, i < p.cycleCount && styles.dotFilled]} />
          ))}
        </View>
      </View>

      <Pressable
        onPress={p.toggle}
        style={({ pressed }) => [
          styles.mainBtn,
          { width: 220 * k, paddingVertical: 18 * k, borderRadius: 18 * k },
          pressed && { opacity: 0.85 },
        ]}
      >
        <Text style={[styles.mainBtnText, { color, fontSize: 22 * k }]}>{startLabel}</Text>
      </Pressable>

      <View style={styles.goals}>
        {p.celebration ? (
          <Pressable disabled={!ch.challenge} onPress={() => setChallengeOpen(true)} accessibilityLiveRegion="polite">
            <Text style={[styles.banner, { fontSize: 18 * k }]}>
              {p.celebration.kind === 'badge' ? t('newBadge', { n: p.celebration.days }) : t('dailyGoalDone')}
            </Text>
            {ch.challenge && <Text style={[styles.bannerLink, { fontSize: 16 * k }]}>{t('tellFriends')}</Text>}
          </Pressable>
        ) : (
          <Pressable onPress={() => setStatsOpen(true)} accessibilityRole="button" accessibilityHint={t('stats')}>
            <GoalRings
              size={52 * k}
              goals={[
                {
                  label: t('today'),
                  value: p.progress.today,
                  goal: p.settings.dailyGoal,
                },
                {
                  label: t('thisWeek'),
                  value: p.progress.week,
                  goal: p.settings.weeklyGoal,
                },
                {
                  label: t('thisMonth'),
                  value: p.progress.month,
                  goal: p.settings.monthlyGoal,
                },
              ]}
            />
          </Pressable>
        )}
      </View>

      <View style={styles.secondary}>
        <Pressable onPress={p.reset} hitSlop={12} accessibilityLabel={t('reset')}>
          <Text style={[styles.icon, { fontSize: 28 * k }]}>↺</Text>
        </Pressable>
        <Text style={[styles.today, { fontSize: 16 * k }]}>
          {t('streak')}: {p.progress.streak} 🔥
        </Text>
        <Pressable onPress={p.skip} hitSlop={12} accessibilityLabel={t('skip')}>
          <Text style={[styles.icon, { fontSize: 28 * k }]}>⏭︎</Text>
        </Pressable>
      </View>

      <SettingsSheet
        visible={settingsOpen && !linkPending}
        settings={p.settings}
        accent={color}
        onChange={p.updateSettings}
        onClose={() => setSettingsOpen(false)}
      />
      <StatsSheet
        visible={statsOpen && !linkPending}
        history={p.history}
        badges={p.badges}
        dailyGoal={p.settings.dailyGoal}
        accent={color}
        onClose={() => setStatsOpen(false)}
      />
      <ChallengeSheet
        visible={showChallenge}
        accent={color}
        history={p.history}
        dailyGoal={p.settings.dailyGoal}
        challenge={ch.challenge}
        profile={ch.profile}
        linkResult={ch.linkResult}
        onClearLinkResult={ch.clearLinkResult}
        onHandleText={ch.handleText}
        onSetName={ch.setName}
        onStart={ch.start}
        onAccept={(payload) => {
          ch.accept(payload);
          setChallengeOpen(true); // stay on the challenge after joining
        }}
        onLeave={ch.leave}
        onClose={closeChallenge}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <PomodoroScreen />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  header: {
    width: '100%',
    paddingHorizontal: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerButtons: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  brand: { color: '#fff', fontSize: 22, fontWeight: '800' },
  icon: { color: '#fff', fontSize: 28 },
  tabs: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.12)',
    borderRadius: 14,
    padding: 4,
    marginHorizontal: 16,
  },
  tab: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10 },
  tabActive: { backgroundColor: 'rgba(255,255,255,0.25)' },
  tabText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  ringWrap: { alignItems: 'center', justifyContent: 'center' },
  time: {
    color: '#fff',
    fontSize: 72,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  dots: { flexDirection: 'row', gap: 8, marginTop: 8 },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  dotFilled: { backgroundColor: '#fff' },
  mainBtn: {
    backgroundColor: '#fff',
    paddingVertical: 18,
    width: 220,
    alignItems: 'center',
    borderRadius: 18,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  mainBtnText: { fontSize: 22, fontWeight: '800', letterSpacing: 2 },
  secondary: {
    width: '100%',
    paddingHorizontal: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  today: { color: '#fff', fontSize: 16, fontWeight: '600' },
  goals: { minHeight: 100, justifyContent: 'center' },
  bannerLink: { color: '#fff', fontWeight: '700', textAlign: 'center', marginTop: 8, textDecorationLine: 'underline' },
  banner: {
    color: '#fff',
    fontWeight: '800',
    textAlign: 'center',
    paddingHorizontal: 24,
  },
});
