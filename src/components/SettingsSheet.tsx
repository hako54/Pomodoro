import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { LANGUAGES, LanguageSetting, t } from "../i18n";
import { Settings } from "../storage";

type Props = {
  visible: boolean;
  settings: Settings;
  accent: string;
  onChange: (s: Settings) => void;
  onClose: () => void;
};

function Stepper({
  label,
  value,
  unit,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.stepper}>
        <Pressable
          accessibilityLabel={`${label} -`}
          style={styles.stepBtn}
          onPress={() => onChange(Math.max(min, value - step))}
        >
          <Text style={styles.stepText}>−</Text>
        </Pressable>
        <Text style={styles.value}>
          {value} {unit}
        </Text>
        <Pressable
          accessibilityLabel={`${label} +`}
          style={styles.stepBtn}
          onPress={() => onChange(Math.min(max, value + step))}
        >
          <Text style={styles.stepText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function SettingsSheet({
  visible,
  settings,
  accent,
  onChange,
  onClose,
}: Props) {
  const [picking, setPicking] = useState(false);
  const set = (patch: Partial<Settings>) => onChange({ ...settings, ...patch });
  const close = () => {
    setPicking(false);
    onClose();
  };
  const languageName =
    settings.language === "auto"
      ? t("systemLanguage")
      : LANGUAGES.find((l) => l.code === settings.language)?.name;
  const options: { code: LanguageSetting; name: string }[] = [
    { code: "auto", name: t("systemLanguage") },
    ...LANGUAGES,
  ];

  if (picking) {
    return (
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => setPicking(false)}
      >
        <View style={styles.root}>
          <Pressable style={styles.backdrop} onPress={close} />
          <View style={[styles.sheet, styles.pickerSheet]}>
            <View style={styles.pickerHeader}>
              <Pressable
                hitSlop={12}
                onPress={() => setPicking(false)}
                accessibilityRole="button"
              >
                <Text style={[styles.back, { color: accent }]}>
                  ‹ {t("settings")}
                </Text>
              </Pressable>
            </View>
            <Text style={styles.title}>{t("language")}</Text>
            <ScrollView>
              {options.map((o) => {
                const selected = settings.language === o.code;
                return (
                  <Pressable
                    key={o.code}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    style={styles.langRow}
                    onPress={() => {
                      set({ language: o.code });
                      setPicking(false);
                    }}
                  >
                    <Text style={styles.label}>{o.name}</Text>
                    {selected && (
                      <Text style={[styles.check, { color: accent }]}>✓</Text>
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={close}
    >
      <View style={styles.root}>
        <Pressable style={styles.backdrop} onPress={close} />
        <View style={[styles.sheet, styles.mainSheet]}>
          <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.title}>{t("settings")}</Text>
            <Pressable
              style={styles.row}
              accessibilityRole="button"
              onPress={() => setPicking(true)}
            >
              <Text style={styles.label}>{t("language")}</Text>
              <Text style={styles.langValue}>{languageName} ›</Text>
            </Pressable>
            <Stepper
              label={t("focus")}
              value={settings.focusMinutes}
              unit={t("minutes")}
              min={1}
              max={90}
              onChange={(v) => set({ focusMinutes: v })}
            />
            <Stepper
              label={t("shortBreak")}
              value={settings.shortBreakMinutes}
              unit={t("minutes")}
              min={1}
              max={30}
              onChange={(v) => set({ shortBreakMinutes: v })}
            />
            <Stepper
              label={t("longBreak")}
              value={settings.longBreakMinutes}
              unit={t("minutes")}
              min={1}
              max={60}
              onChange={(v) => set({ longBreakMinutes: v })}
            />
            <Stepper
              label={t("longBreakEvery")}
              value={settings.longBreakInterval}
              unit={t("sessions")}
              min={2}
              max={8}
              onChange={(v) => set({ longBreakInterval: v })}
            />
            <View style={styles.row}>
              <Text style={styles.label}>{t("autoStart")}</Text>
              <Switch
                value={settings.autoStart}
                onValueChange={(v) => set({ autoStart: v })}
                trackColor={{ true: accent }}
              />
            </View>
            <Text style={[styles.section, { color: accent }]}>
              {t("goals")}
            </Text>
            <Stepper
              label={t("dailyGoal")}
              value={settings.dailyGoal}
              unit="🍅"
              min={1}
              max={24}
              onChange={(v) => set({ dailyGoal: v })}
            />
            <Stepper
              label={t("weeklyGoal")}
              value={settings.weeklyGoal}
              unit="🍅"
              min={5}
              max={150}
              step={5}
              onChange={(v) => set({ weeklyGoal: v })}
            />
            <Stepper
              label={t("monthlyGoal")}
              value={settings.monthlyGoal}
              unit="🍅"
              min={10}
              max={600}
              step={10}
              onChange={(v) => set({ monthlyGoal: v })}
            />
          </ScrollView>
          <Pressable
            style={[styles.doneBtn, { backgroundColor: accent }]}
            onPress={close}
          >
            <Text style={styles.doneText}>{t("done")}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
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
    alignSelf: "center",
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    gap: 8,
  },
  title: { fontSize: 20, fontWeight: "700", marginBottom: 8, color: "#222" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  label: { fontSize: 16, color: "#333", flexShrink: 1, marginRight: 12 },
  stepper: { flexDirection: "row", alignItems: "center", gap: 8 },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
    justifyContent: "center",
  },
  stepText: { fontSize: 20, fontWeight: "600", color: "#333" },
  value: {
    minWidth: 72,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
    color: "#222",
  },
  pickerSheet: { maxHeight: "80%" },
  mainSheet: { maxHeight: "90%" },
  content: { gap: 8 },
  section: {
    fontSize: 14,
    fontWeight: "700",
    marginTop: 16,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  pickerHeader: { flexDirection: "row" },
  back: { fontSize: 16, fontWeight: "600" },
  langRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#e5e5e5",
  },
  langValue: { fontSize: 16, color: "#666" },
  check: { fontSize: 18, fontWeight: "700" },
  doneBtn: {
    marginTop: 16,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  doneText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
