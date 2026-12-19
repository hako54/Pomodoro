import { StyleSheet, Text, View } from 'react-native';
import { ProgressRing } from './ProgressRing';

type Goal = { label: string; value: number; goal: number };

function GoalRing({ label, value, goal, size }: Goal & { size: number }) {
  const done = value >= goal;
  return (
    <View style={styles.item} accessible accessibilityLabel={`${label}: ${value} / ${goal}`}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <ProgressRing
          size={size}
          stroke={Math.max(4, size / 10)}
          progress={value / goal}
          color="#fff"
          track="rgba(255,255,255,0.25)"
        />
        <Text style={[styles.inner, { fontSize: size * (done ? 0.4 : 0.3) }]}>{done ? '✓' : value}</Text>
      </View>
      <Text style={[styles.label, { fontSize: size * 0.24 }]} numberOfLines={1}>
        {label}
      </Text>
      <Text style={[styles.count, { fontSize: size * 0.22 }]}>
        {value}/{goal}
      </Text>
    </View>
  );
}

export function GoalRings({ goals, size }: { goals: Goal[]; size: number }) {
  return (
    <View style={[styles.row, { gap: size * 0.6 }]}>
      {goals.map((g) => (
        <GoalRing key={g.label} {...g} size={size} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center' },
  item: { alignItems: 'center', minWidth: 64 },
  inner: { color: '#fff', fontWeight: '800', fontVariant: ['tabular-nums'] },
  label: { color: '#fff', fontWeight: '700', marginTop: 6 },
  count: { color: 'rgba(255,255,255,0.8)', fontWeight: '600', fontVariant: ['tabular-nums'] },
});
