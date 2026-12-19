import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  BADGES,
  bestStreak,
  computeProgress,
  lastDays,
  totalCount,
} from "../goals";
import { languageCode, t } from "../i18n";
import { History } from "../storage";

type Props = {
  visible: boolean;
  history: History;
  badges: number[];
  dailyGoal: number;
  accent: string;
  onClose: () => void;
};

const CHART_HEIGHT = 140;

function weekday(date: Date): string {
  try {
    return date.toLocaleDateString(languageCode(), { weekday: "short" });
  } catch {
    return String(date.getDate());
  }
}

export function StatsSheet({
  visible,
  history,
  badges,
  dailyGoal,
  accent,
  onClose,
}: Props) {
  const days = lastDays(history, 7);
  const max = Math.max(dailyGoal, ...days.map((d) => d.count), 1);
  const goalY = (dailyGoal / max) * CHART_HEIGHT;
  const streak = computeProgress(history, dailyGoal).streak;
  const best = Math.max(bestStreak(history, dailyGoal), streak);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <ScrollView contentContainerStyle={{ gap: 12 }}>
            <Text style={styles.title}>{t("stats")}</Text>

            <View style={styles.summary}>
              <Summary label={t("total")} value={`${totalCount(history)} 🍅`} />
              <Summary label={t("currentStreak")} value={`${streak} 🔥`} />
              <Summary label={t("bestStreak")} value={`${best} 🏆`} />
            </View>

            <Text style={[styles.section, { color: accent }]}>
              {t("last7Days")}
            </Text>
            <View style={styles.chart}>
              <View
                style={[
                  styles.goalLine,
                  { bottom: goalY + 24, borderColor: accent },
                ]}
              />
              {days.map(({ date, count }, i) => {
                const h = (count / max) * CHART_HEIGHT;
                const isToday = i === days.length - 1;
                return (
                  <View
                    key={i}
                    style={styles.barCol}
                    accessible
                    accessibilityLabel={`${weekday(date)}: ${count}`}
                  >
                    <Text style={styles.barValue}>
                      {count > 0 ? count : ""}
                    </Text>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: Math.max(h, 4),
                          backgroundColor:
                            count >= dailyGoal
                              ? accent
                              : count > 0
                                ? `${accent}88`
                                : "#eee",
                        },
                      ]}
                    />
                    <Text
                      style={[
                        styles.barLabel,
                        isToday && { color: accent, fontWeight: "800" },
                      ]}
                    >
                      {weekday(date)}
                    </Text>
                  </View>
                );
              })}
            </View>

            <Text style={[styles.section, { color: accent }]}>
              {t("badges")}
            </Text>
            <View style={styles.badges}>
              {BADGES.map((b) => {
                const earned = badges.includes(b.days);
                return (
                  <View
                    key={b.days}
                    style={styles.badge}
                    accessible
                    accessibilityLabel={`${t("nDays", { n: b.days })}${earned ? " ✓" : ""}`}
                  >
                    <View
                      style={[
                        styles.badgeCircle,
                        earned
                          ? {
                              backgroundColor: `${accent}22`,
                              borderColor: accent,
                            }
                          : styles.locked,
                      ]}
                    >
                      <Text
                        style={[styles.badgeIcon, !earned && { opacity: 0.25 }]}
                      >
                        {b.icon}
                      </Text>
                    </View>
                    <Text
                      style={[styles.badgeLabel, !earned && { color: "#aaa" }]}
                    >
                      {t("nDays", { n: b.days })}
                    </Text>
                  </View>
                );
              })}
            </View>
          </ScrollView>
          <Pressable
            style={[styles.doneBtn, { backgroundColor: accent }]}
            onPress={onClose}
          >
            <Text style={styles.doneText}>{t("done")}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryItem}>
      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.summaryLabel} numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "flex-end" },
  backdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  sheet: {
    width: "100%",
    maxWidth: 640,
    maxHeight: "90%",
    alignSelf: "center",
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  title: { fontSize: 20, fontWeight: "700", color: "#222" },
  section: {
    fontSize: 14,
    fontWeight: "700",
    marginTop: 8,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  summary: { flexDirection: "row", gap: 8 },
  summaryItem: {
    flex: 1,
    backgroundColor: "#f6f6f6",
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: "800",
    color: "#222",
    fontVariant: ["tabular-nums"],
  },
  summaryLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
    textAlign: "center",
  },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: CHART_HEIGHT + 40,
    gap: 8,
  },
  goalLine: {
    position: "absolute",
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderStyle: "dashed",
  },
  barCol: { flex: 1, alignItems: "center", justifyContent: "flex-end" },
  bar: { width: "70%", borderRadius: 6 },
  barValue: {
    fontSize: 12,
    fontWeight: "700",
    color: "#444",
    marginBottom: 4,
    height: 16,
  },
  barLabel: { fontSize: 12, color: "#666", marginTop: 6, height: 18 },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  badge: { width: 72, alignItems: "center" },
  badgeCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  locked: { backgroundColor: "#f3f3f3", borderColor: "#e3e3e3" },
  badgeIcon: { fontSize: 26 },
  badgeLabel: { fontSize: 12, fontWeight: "600", color: "#333", marginTop: 4 },
  doneBtn: {
    marginTop: 16,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  doneText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
