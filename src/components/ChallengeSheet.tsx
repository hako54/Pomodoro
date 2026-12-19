import { useRef, useState } from 'react';
import { Alert, Modal, Platform, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import {
  Challenge,
  dayIndex,
  emojiRow,
  isFinished,
  makeLink,
  MAX_NAME,
  myCounts,
  Payload,
  teamStreak,
  total,
} from '../challenge';
import { t } from '../i18n';
import { History, Profile } from '../storage';
import { LinkResult } from '../useChallenge';

type Props = {
  visible: boolean;
  accent: string;
  history: History;
  dailyGoal: number;
  challenge: Challenge | null;
  profile: Profile;
  linkResult: LinkResult | null;
  onClearLinkResult: () => void;
  onHandleText: (text: string) => LinkResult;
  onSetName: (name: string) => void;
  onStart: (days: number, goal: number) => void;
  onAccept: (payload: Payload) => void;
  onLeave: () => void;
  onClose: () => void;
};

const DURATIONS = [7, 14, 30];

function ago(ms: number): string {
  const h = Math.floor((Date.now() - ms) / 3600000);
  if (h < 1) return t('updatedNow');
  if (h < 24) return t('updatedHours', { n: h });
  return t('updatedDays', { n: Math.floor(h / 24) });
}

type Row = { id: string; name: string; counts: number[]; me: boolean; updatedAt?: number };

function rows(c: Challenge, profile: Profile, mine: number[]): Row[] {
  return [
    { id: profile.id, name: profile.name || t('you'), counts: mine, me: true },
    ...c.friends.map((f) => ({ id: f.id, name: f.name, counts: f.counts, me: false, updatedAt: f.updatedAt })),
  ].sort((a, b) => total(b.counts) - total(a.counts));
}

/** Day squares: full = goal met, faint = some, empty = none, outline = not yet. */
function Squares({
  c,
  counts,
  size,
  color,
  onDark,
}: {
  c: Challenge;
  counts: number[];
  size: number;
  color: string;
  onDark?: boolean;
}) {
  const today = dayIndex(c);
  const empty = onDark ? 'rgba(255,255,255,0.2)' : '#eee';
  return (
    <View style={[styles.squares, { gap: size / 4 }]}>
      {Array.from({ length: c.days }, (_, i) => {
        const n = counts[i];
        const future = n === undefined || i > today;
        const bg = future
          ? 'transparent'
          : n >= c.goal
            ? color
            : n > 0
              ? onDark
                ? 'rgba(255,255,255,0.5)'
                : `${color}66`
              : empty;
        return (
          <View
            key={i}
            style={{
              width: size,
              height: size,
              borderRadius: size / 4,
              backgroundColor: bg,
              borderWidth: future ? 1 : 0,
              borderColor: onDark ? 'rgba(255,255,255,0.35)' : '#ddd',
            }}
          />
        );
      })}
    </View>
  );
}

export function ChallengeSheet(props: Props) {
  const { visible, accent, history, dailyGoal, challenge, profile, linkResult, onClose } = props;
  const [days, setDays] = useState(7);
  const [goal, setGoal] = useState(dailyGoal);
  const [paste, setPaste] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const cardRef = useRef<View>(null);

  const invite = linkResult?.kind === 'invite' ? linkResult : null;
  const needName = !profile.name.trim();

  const submitPaste = () => {
    const r = props.onHandleText(paste);
    setPaste('');
    setMessage(
      r.kind === 'invalid' ? t('invalidLink') : r.kind === 'updated' ? t('progressUpdated', { name: r.name }) : null,
    );
  };

  const share = async (c: Challenge, mine: number[]) => {
    if (needName) {
      setMessage(t('nameNeeded'));
      return;
    }
    const link = makeLink(c, profile, mine);
    const lines = rows(c, profile, mine).map(
      (r) => `${r.me ? profile.name : r.name}: ${emojiRow(c, r.counts)} ${total(r.counts)} 🍅`,
    );
    const day = isFinished(c) ? t('finished') : t('dayOf', { d: dayIndex(c) + 1, n: c.days });
    const text = [
      `🍅 Pomodoro ${t('challenge')} · ${day}`,
      ...lines,
      c.friends.length ? `${t('teamStreak')}: ${teamStreak(c, mine)} 🔥` : '',
      `${t('shareJoin')} ${link}`,
    ]
      .filter(Boolean)
      .join('\n');
    try {
      if (Platform.OS === 'ios' && cardRef.current) {
        const uri = await captureRef(cardRef, { format: 'png', quality: 1 });
        await Share.share({ message: text, url: uri });
      } else {
        await Share.share({ message: text });
      }
    } catch {
      try {
        await Share.share({ message: text });
      } catch {}
    }
  };

  const confirmLeave = () =>
    Alert.alert(t('leave'), t('leaveConfirm'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('leave'), style: 'destructive', onPress: props.onLeave },
    ]);

  const nameField = (
    <View style={styles.field}>
      <Text style={styles.label}>{t('yourName')}</Text>
      <TextInput
        value={profile.name}
        onChangeText={props.onSetName}
        placeholder={t('namePlaceholder')}
        maxLength={MAX_NAME}
        style={styles.input}
        autoCorrect={false}
        returnKeyType="done"
      />
    </View>
  );

  let body: React.ReactNode;
  if (invite) {
    const p = invite.payload;
    body = (
      <>
        <View style={[styles.inviteCard, { borderColor: accent }]}>
          <Text style={styles.inviteText}>{t('invitedBy', { name: p.from.name, days: p.days, goal: p.goal })}</Text>
          {invite.replaces && <Text style={styles.warn}>{t('replaceWarning')}</Text>}
        </View>
        {nameField}
        <Pressable
          style={[styles.primary, { backgroundColor: accent }, needName && styles.disabled]}
          disabled={needName}
          onPress={() => props.onAccept(p)}
        >
          <Text style={styles.primaryText}>{t('join')}</Text>
        </Pressable>
        <Pressable style={styles.secondaryBtn} onPress={props.onClearLinkResult}>
          <Text style={[styles.secondaryText, { color: accent }]}>{t('cancel')}</Text>
        </Pressable>
      </>
    );
  } else if (!challenge) {
    body = (
      <>
        <Text style={styles.intro}>{t('challengeIntro')}</Text>
        {nameField}
        <Text style={styles.label}>{t('duration')}</Text>
        <View style={styles.segment}>
          {DURATIONS.map((d) => (
            <Pressable
              key={d}
              onPress={() => setDays(d)}
              style={[styles.segmentItem, days === d && { backgroundColor: accent }]}
              accessibilityState={{ selected: days === d }}
            >
              <Text style={[styles.segmentText, days === d && { color: '#fff' }]}>{t('nDays', { n: d })}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.rowBetween}>
          <Text style={styles.label}>{t('dailyGoal')}</Text>
          <View style={styles.stepper}>
            <Pressable style={styles.stepBtn} onPress={() => setGoal(Math.max(1, goal - 1))} accessibilityLabel="-">
              <Text style={styles.stepText}>−</Text>
            </Pressable>
            <Text style={styles.value}>{goal} 🍅</Text>
            <Pressable style={styles.stepBtn} onPress={() => setGoal(Math.min(24, goal + 1))} accessibilityLabel="+">
              <Text style={styles.stepText}>+</Text>
            </Pressable>
          </View>
        </View>
        <Pressable
          style={[styles.primary, { backgroundColor: accent }, needName && styles.disabled]}
          disabled={needName}
          onPress={() => props.onStart(days, goal)}
        >
          <Text style={styles.primaryText}>{t('startChallenge')}</Text>
        </Pressable>
        <Text style={[styles.label, { marginTop: 12 }]}>{t('haveLink')}</Text>
        <View style={styles.pasteRow}>
          <TextInput
            value={paste}
            onChangeText={setPaste}
            placeholder={t('pasteLink')}
            style={[styles.input, { flex: 1 }]}
            autoCapitalize="none"
            autoCorrect={false}
            onSubmitEditing={submitPaste}
          />
          <Pressable style={[styles.smallBtn, { backgroundColor: accent }]} onPress={submitPaste} disabled={!paste}>
            <Text style={styles.primaryText}>{t('join')}</Text>
          </Pressable>
        </View>
      </>
    );
  } else {
    const c = challenge;
    const mine = myCounts(c, history);
    const list = rows(c, profile, mine);
    const finished = isFinished(c);
    const streak = teamStreak(c, mine);
    const winner = finished && list.length > 1 ? list[0] : null;
    const squareSize = c.days > 14 ? 8 : c.days > 7 ? 12 : 18;
    body = (
      <>
        {/* What gets shared as an image (iOS). */}
        <View ref={cardRef} collapsable={false} style={[styles.card, { backgroundColor: accent }]}>
          <Text style={styles.cardTitle}>
            🍅 {t('challenge')} · {finished ? t('finished') : t('dayOf', { d: dayIndex(c) + 1, n: c.days })}
          </Text>
          {list.map((r) => (
            <View key={r.id} style={styles.cardRow}>
              <Text style={styles.cardName} numberOfLines={1}>
                {r.me ? profile.name || t('you') : r.name}
              </Text>
              <Squares c={c} counts={r.counts} size={squareSize} color="#fff" onDark />
              <Text style={styles.cardTotal}>{total(r.counts)}</Text>
            </View>
          ))}
          {c.friends.length > 0 && (
            <Text style={styles.cardStreak}>
              {t('teamStreak')}: {streak} 🔥
            </Text>
          )}
          {winner && (
            <Text style={styles.cardStreak}>{t('winner', { name: winner.me ? profile.name : winner.name })}</Text>
          )}
        </View>

        {list.map((r) =>
          r.me ? null : (
            <Text key={r.id} style={styles.updated}>
              {r.name}: {ago(r.updatedAt ?? 0)}
            </Text>
          ),
        )}
        {c.friends.length === 0 && <Text style={styles.intro}>{t('waitingFriends')}</Text>}
        {needName && nameField}

        <Pressable style={[styles.primary, { backgroundColor: accent }]} onPress={() => share(c, mine)}>
          <Text style={styles.primaryText}>{t('sendProgress')}</Text>
        </Pressable>

        <Text style={[styles.label, { marginTop: 12 }]}>{t('addFriendLink')}</Text>
        <View style={styles.pasteRow}>
          <TextInput
            value={paste}
            onChangeText={setPaste}
            placeholder={t('pasteLink')}
            style={[styles.input, { flex: 1 }]}
            autoCapitalize="none"
            autoCorrect={false}
            onSubmitEditing={submitPaste}
          />
          <Pressable style={[styles.smallBtn, { backgroundColor: accent }]} onPress={submitPaste} disabled={!paste}>
            <Text style={styles.primaryText}>+</Text>
          </Pressable>
        </View>

        <Pressable style={styles.secondaryBtn} onPress={confirmLeave}>
          <Text style={styles.leaveText}>{t('leave')}</Text>
        </Pressable>
      </>
    );
  }

  const close = () => {
    setMessage(null);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <View style={styles.root}>
        <Pressable style={styles.backdrop} onPress={close} />
        <View style={styles.sheet}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <View style={styles.rowBetween}>
              <Text style={styles.title}>🏁 {t('challenge')}</Text>
              <Pressable onPress={close} hitSlop={12} accessibilityLabel={t('done')}>
                <Text style={[styles.secondaryText, { color: accent }]}>{t('done')}</Text>
              </Pressable>
            </View>
            {message && <Text style={[styles.message, { color: accent }]}>{message}</Text>}
            {linkResult?.kind === 'updated' && !message && (
              <Text style={[styles.message, { color: accent }]}>{t('progressUpdated', { name: linkResult.name })}</Text>
            )}
            {body}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    width: '100%',
    maxWidth: 640,
    maxHeight: '92%',
    alignSelf: 'center',
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  content: { gap: 12, paddingBottom: 40 },
  title: { fontSize: 20, fontWeight: '700', color: '#222' },
  intro: { fontSize: 15, color: '#555', lineHeight: 21 },
  message: { fontSize: 15, fontWeight: '700' },
  field: { gap: 6 },
  label: { fontSize: 15, fontWeight: '600', color: '#333' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    color: '#222',
  },
  segment: { flexDirection: 'row', gap: 8 },
  segmentItem: { flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: '#f0f0f0', alignItems: 'center' },
  segmentText: { fontSize: 15, fontWeight: '700', color: '#333' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { fontSize: 20, fontWeight: '600', color: '#333' },
  value: { minWidth: 56, textAlign: 'center', fontSize: 16, fontWeight: '600', color: '#222' },
  primary: { borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  disabled: { opacity: 0.4 },
  secondaryBtn: { alignItems: 'center', paddingVertical: 8 },
  secondaryText: { fontSize: 16, fontWeight: '700' },
  leaveText: { fontSize: 15, color: '#999' },
  pasteRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  smallBtn: { borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12 },
  inviteCard: { borderWidth: 2, borderRadius: 16, padding: 16, gap: 8 },
  inviteText: { fontSize: 17, fontWeight: '700', color: '#222', lineHeight: 24 },
  warn: { fontSize: 14, color: '#a15c00' },
  card: { borderRadius: 20, padding: 18, gap: 12 },
  cardTitle: { color: '#fff', fontSize: 18, fontWeight: '800' },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  cardName: { color: '#fff', fontSize: 15, fontWeight: '700', width: 72 },
  cardTotal: { color: '#fff', fontSize: 15, fontWeight: '800', marginLeft: 'auto', fontVariant: ['tabular-nums'] },
  cardStreak: { color: '#fff', fontSize: 15, fontWeight: '700' },
  squares: { flexDirection: 'row', flexWrap: 'wrap', flexShrink: 1 },
  updated: { fontSize: 13, color: '#888' },
});
