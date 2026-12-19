// Translations for the six most spoken languages worldwide, plus Turkish.
// Each language is listed with its own (native) name for the language picker.

const en = {
  focus: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
  start: 'START',
  pause: 'PAUSE',
  resume: 'RESUME',
  today: 'Today',
  focusDone: 'Focus session complete! Time for a break.',
  breakDone: "Break's over. Ready to focus?",
  settings: 'Settings',
  minutes: 'min',
  autoStart: 'Auto-start next session',
  longBreakEvery: 'Long break every',
  sessions: 'sessions',
  done: 'Done',
  focusTitle: 'Time to focus!',
  breakTitle: 'Time for a break!',
  language: 'Language',
  systemLanguage: 'Device language',
  reset: 'Reset',
  skip: 'Skip',
  thisWeek: 'This week',
  thisMonth: 'This month',
  goals: 'Goals',
  dailyGoal: 'Daily goal',
  weeklyGoal: 'Weekly goal',
  monthlyGoal: 'Monthly goal',
  streak: 'Streak',
  dailyGoalDone: 'Daily goal reached! 🎉',
  stats: 'Statistics',
  last7Days: 'Last 7 days',
  total: 'Total',
  currentStreak: 'Current streak',
  bestStreak: 'Best streak',
  badges: 'Badges',
  nDays: '{n} days',
  newBadge: 'New badge: {n}-day streak! 🏅',
};

export type StringKey = keyof typeof en;
type Strings = Record<StringKey, string>;

const tr: Strings = {
  focus: 'Odaklan',
  shortBreak: 'Kısa Mola',
  longBreak: 'Uzun Mola',
  start: 'BAŞLAT',
  pause: 'DURAKLAT',
  resume: 'DEVAM',
  today: 'Bugün',
  focusDone: 'Odak seansı bitti! Mola zamanı.',
  breakDone: 'Mola bitti. Odaklanmaya hazır mısın?',
  settings: 'Ayarlar',
  minutes: 'dk',
  autoStart: 'Sonraki seansı otomatik başlat',
  longBreakEvery: 'Uzun mola sıklığı',
  sessions: 'seans',
  done: 'Tamam',
  focusTitle: 'Odaklanma zamanı!',
  breakTitle: 'Mola zamanı!',
  language: 'Dil',
  systemLanguage: 'Cihaz dili',
  reset: 'Sıfırla',
  skip: 'Atla',
  thisWeek: 'Bu hafta',
  thisMonth: 'Bu ay',
  goals: 'Hedefler',
  dailyGoal: 'Günlük hedef',
  weeklyGoal: 'Haftalık hedef',
  monthlyGoal: 'Aylık hedef',
  streak: 'Seri',
  dailyGoalDone: 'Günlük hedef tamam! 🎉',
  stats: 'İstatistikler',
  last7Days: 'Son 7 gün',
  total: 'Toplam',
  currentStreak: 'Mevcut seri',
  bestStreak: 'En uzun seri',
  badges: 'Rozetler',
  nDays: '{n} gün',
  newBadge: 'Yeni rozet: {n} günlük seri! 🏅',
};

const zh: Strings = {
  focus: '专注',
  shortBreak: '短休息',
  longBreak: '长休息',
  start: '开始',
  pause: '暂停',
  resume: '继续',
  today: '今天',
  focusDone: '专注完成！休息一下吧。',
  breakDone: '休息结束，准备好专注了吗？',
  settings: '设置',
  minutes: '分钟',
  autoStart: '自动开始下一轮',
  longBreakEvery: '长休息间隔',
  sessions: '轮',
  done: '完成',
  focusTitle: '该专注了！',
  breakTitle: '该休息了！',
  language: '语言',
  systemLanguage: '跟随设备',
  reset: '重置',
  skip: '跳过',
  thisWeek: '本周',
  thisMonth: '本月',
  goals: '目标',
  dailyGoal: '每日目标',
  weeklyGoal: '每周目标',
  monthlyGoal: '每月目标',
  streak: '连续',
  dailyGoalDone: '今日目标达成！🎉',
  stats: '统计',
  last7Days: '最近 7 天',
  total: '总计',
  currentStreak: '当前连续',
  bestStreak: '最长连续',
  badges: '徽章',
  nDays: '{n} 天',
  newBadge: '新徽章：连续 {n} 天！🏅',
};

const hi: Strings = {
  focus: 'फ़ोकस',
  shortBreak: 'छोटा ब्रेक',
  longBreak: 'लंबा ब्रेक',
  start: 'शुरू करें',
  pause: 'रोकें',
  resume: 'जारी रखें',
  today: 'आज',
  focusDone: 'फ़ोकस सत्र पूरा हुआ! अब ब्रेक लें।',
  breakDone: 'ब्रेक खत्म। फ़ोकस के लिए तैयार?',
  settings: 'सेटिंग्स',
  minutes: 'मिनट',
  autoStart: 'अगला सत्र अपने-आप शुरू करें',
  longBreakEvery: 'लंबा ब्रेक हर',
  sessions: 'सत्र',
  done: 'हो गया',
  focusTitle: 'फ़ोकस करने का समय!',
  breakTitle: 'ब्रेक का समय!',
  language: 'भाषा',
  systemLanguage: 'डिवाइस की भाषा',
  reset: 'रीसेट',
  skip: 'छोड़ें',
  thisWeek: 'इस हफ़्ते',
  thisMonth: 'इस महीने',
  goals: 'लक्ष्य',
  dailyGoal: 'दैनिक लक्ष्य',
  weeklyGoal: 'साप्ताहिक लक्ष्य',
  monthlyGoal: 'मासिक लक्ष्य',
  streak: 'लगातार',
  dailyGoalDone: 'आज का लक्ष्य पूरा! 🎉',
  stats: 'आँकड़े',
  last7Days: 'पिछले 7 दिन',
  total: 'कुल',
  currentStreak: 'मौजूदा सिलसिला',
  bestStreak: 'सबसे लंबा सिलसिला',
  badges: 'बैज',
  nDays: '{n} दिन',
  newBadge: 'नया बैज: {n} दिन का सिलसिला! 🏅',
};

const es: Strings = {
  focus: 'Enfoque',
  shortBreak: 'Descanso corto',
  longBreak: 'Descanso largo',
  start: 'EMPEZAR',
  pause: 'PAUSAR',
  resume: 'REANUDAR',
  today: 'Hoy',
  focusDone: '¡Sesión de enfoque completada! Hora de descansar.',
  breakDone: 'Se acabó el descanso. ¿Listo para concentrarte?',
  settings: 'Ajustes',
  minutes: 'min',
  autoStart: 'Iniciar la siguiente sesión automáticamente',
  longBreakEvery: 'Descanso largo cada',
  sessions: 'sesiones',
  done: 'Listo',
  focusTitle: '¡Hora de concentrarse!',
  breakTitle: '¡Hora de descansar!',
  language: 'Idioma',
  systemLanguage: 'Idioma del dispositivo',
  reset: 'Reiniciar',
  skip: 'Saltar',
  thisWeek: 'Esta semana',
  thisMonth: 'Este mes',
  goals: 'Metas',
  dailyGoal: 'Meta diaria',
  weeklyGoal: 'Meta semanal',
  monthlyGoal: 'Meta mensual',
  streak: 'Racha',
  dailyGoalDone: '¡Meta diaria cumplida! 🎉',
  stats: 'Estadísticas',
  last7Days: 'Últimos 7 días',
  total: 'Total',
  currentStreak: 'Racha actual',
  bestStreak: 'Mejor racha',
  badges: 'Insignias',
  nDays: '{n} días',
  newBadge: '¡Nueva insignia: racha de {n} días! 🏅',
};

const fr: Strings = {
  focus: 'Concentration',
  shortBreak: 'Pause courte',
  longBreak: 'Pause longue',
  start: 'DÉMARRER',
  pause: 'PAUSE',
  resume: 'REPRENDRE',
  today: "Aujourd'hui",
  focusDone: 'Session terminée ! Place à la pause.',
  breakDone: 'La pause est finie. Prêt à vous concentrer ?',
  settings: 'Réglages',
  minutes: 'min',
  autoStart: 'Lancer automatiquement la session suivante',
  longBreakEvery: 'Pause longue toutes les',
  sessions: 'sessions',
  done: 'OK',
  focusTitle: "C'est l'heure de se concentrer !",
  breakTitle: "C'est l'heure de la pause !",
  language: 'Langue',
  systemLanguage: "Langue de l'appareil",
  reset: 'Réinitialiser',
  skip: 'Passer',
  thisWeek: 'Cette semaine',
  thisMonth: 'Ce mois-ci',
  goals: 'Objectifs',
  dailyGoal: 'Objectif quotidien',
  weeklyGoal: 'Objectif hebdo',
  monthlyGoal: 'Objectif mensuel',
  streak: 'Série',
  dailyGoalDone: 'Objectif du jour atteint ! 🎉',
  stats: 'Statistiques',
  last7Days: '7 derniers jours',
  total: 'Total',
  currentStreak: 'Série actuelle',
  bestStreak: 'Meilleure série',
  badges: 'Badges',
  nDays: '{n} jours',
  newBadge: 'Nouveau badge : série de {n} jours ! 🏅',
};

const ar: Strings = {
  focus: 'تركيز',
  shortBreak: 'استراحة قصيرة',
  longBreak: 'استراحة طويلة',
  start: 'ابدأ',
  pause: 'إيقاف مؤقت',
  resume: 'متابعة',
  today: 'اليوم',
  focusDone: 'انتهت جلسة التركيز! حان وقت الاستراحة.',
  breakDone: 'انتهت الاستراحة. هل أنت مستعد للتركيز؟',
  settings: 'الإعدادات',
  minutes: 'د',
  autoStart: 'بدء الجلسة التالية تلقائيًا',
  longBreakEvery: 'استراحة طويلة كل',
  sessions: 'جلسات',
  done: 'تم',
  focusTitle: 'حان وقت التركيز!',
  breakTitle: 'حان وقت الاستراحة!',
  language: 'اللغة',
  systemLanguage: 'لغة الجهاز',
  reset: 'إعادة تعيين',
  skip: 'تخطٍّ',
  thisWeek: 'هذا الأسبوع',
  thisMonth: 'هذا الشهر',
  goals: 'الأهداف',
  dailyGoal: 'الهدف اليومي',
  weeklyGoal: 'الهدف الأسبوعي',
  monthlyGoal: 'الهدف الشهري',
  streak: 'سلسلة',
  dailyGoalDone: 'تم بلوغ الهدف اليومي! 🎉',
  stats: 'الإحصاءات',
  last7Days: 'آخر 7 أيام',
  total: 'المجموع',
  currentStreak: 'السلسلة الحالية',
  bestStreak: 'أطول سلسلة',
  badges: 'الشارات',
  nDays: '{n} يوم',
  newBadge: 'شارة جديدة: سلسلة {n} يوم! 🏅',
};











// Ordered roughly by total number of speakers worldwide.
export const LANGUAGES = [
  { code: 'en', name: 'English', strings: en },
  { code: 'zh', name: '中文', strings: zh },
  { code: 'hi', name: 'हिन्दी', strings: hi },
  { code: 'es', name: 'Español', strings: es },
  { code: 'fr', name: 'Français', strings: fr },
  { code: 'ar', name: 'العربية', strings: ar },
  { code: 'tr', name: 'Türkçe', strings: tr },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]['code'];
/** 'auto' follows the device language. */
export type LanguageSetting = LanguageCode | 'auto';

const byCode = new Map<string, Strings>(LANGUAGES.map((l) => [l.code, l.strings]));

function deviceLanguage(): LanguageCode {
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale ?? 'en';
    const base = locale.toLowerCase().split(/[-_]/)[0];
    return (byCode.has(base) ? base : 'en') as LanguageCode;
  } catch {
    return 'en';
  }
}

let currentCode: LanguageCode = deviceLanguage();
let current: Strings = byCode.get(currentCode)!;

/** Switch the UI language. Call before rendering components that use t(). */
export function setLanguage(setting: LanguageSetting): void {
  // A language removed in a later version falls back to the device language.
  currentCode = setting !== 'auto' && byCode.has(setting) ? setting : deviceLanguage();
  current = byCode.get(currentCode) ?? en;
}

/** BCP 47 code of the active UI language, for Intl date formatting. */
export function languageCode(): string {
  return currentCode === 'zh' ? 'zh-Hans' : currentCode;
}

/** Translate; `{name}` placeholders are filled from `vars`. */
export function t(key: StringKey, vars?: Record<string, string | number>): string {
  const s = current[key];
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s;
}
