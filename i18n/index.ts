import { Platform, Settings } from 'react-native';

/**
 * UI language: Russian when it's the phone's first preferred language,
 * English otherwise.
 *
 * iOS clamps `Intl`/`NSLocale` to the languages the app bundle declares, so a
 * build without a Russian localization would report English even on a Russian
 * phone. The `AppleLanguages` user default holds the phone's real preference
 * list either way — read it first. Android and web: `Intl` / `navigator`.
 */
export type Lang = 'en' | 'ru';

function detectLang(): Lang {
  const candidates: unknown[] = [];
  try {
    if (Platform.OS === 'ios') {
      const langs = Settings.get('AppleLanguages');
      if (Array.isArray(langs)) candidates.push(langs[0]);
    }
  } catch {
    // fall through to Intl
  }
  if (Platform.OS === 'web' && typeof navigator !== 'undefined') {
    candidates.push(navigator.languages?.[0] ?? navigator.language);
  }
  try {
    candidates.push(Intl.DateTimeFormat().resolvedOptions().locale);
  } catch {
    // no Intl — stay English
  }
  const first = candidates.find((c): c is string => typeof c === 'string' && c.length > 0);
  return first?.toLowerCase().startsWith('ru') ? 'ru' : 'en';
}

export const LANG: Lang = detectLang();

/** Russian plural: 1 минута, 2 минуты, 5 минут (also 21, 22, 25, 11–14). */
export function ruPlural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

const ruMoves = (n: number) => `${n} ${ruPlural(n, 'упражнение', 'упражнения', 'упражнений')}`;
const ruMinutes = (n: number) => `${n} ${ruPlural(n, 'минута', 'минуты', 'минут')}`;

const en = {
  disclaimer:
    'Sustain is not medical advice. If a movement causes pain, stop and check with a physiotherapist or doctor.',

  onboarding: {
    skip: 'Skip',
    continue: 'Continue',
    goToDashboard: 'Go to the dashboard',
    minFocus: 'min focus',
    minMove: 'min move',
    step1Title: 'Let your body play again',
    step1Body: (work: number, brk: number) =>
      `Focus for ${work} minutes. Move for ${brk}. Repeat. Small flows for big glows.`,
    step2Title: 'Real mobility, on the floor',
    step2Body: (moves: number) =>
      `${moves} follow-along moves per break. Grab a mat and a bit of space — a chime tells you when to switch.`,
    step3Title: "We'll tell you when it's time",
    step3Body:
      'When your focus session ends, a notification takes you straight to your break. That is all we use notifications for.',
    step4Title: 'Feel it first',
    step4Body: (brk: number) =>
      `No timer needed. Take a ${brk}-minute reset now and see what every break is like.`,
    step4Cta: 'Start my first reset',
  },

  dashboard: {
    today: (n: number) => `${n} today`,
    tryTitle: (brk: number) => `New here? Try a ${brk}-minute reset now`,
    tryBody: 'Three follow-along moves on the floor — this is what every break looks like.',
    startFocus: 'Start Focus',
    startSub: (work: number, brk: number) => `${work} min deep work → ${brk}-min reset`,
    quickRelief: 'Quick Targeted Relief',
    quickReliefSub: 'Stiff right now? Skip the timer — jump straight to a zone.',
    proPlan: 'Sustain Pro · Lifetime',
    freePlan: 'Free plan',
    proPlanSub: 'Every exercise and zone is unlocked. Thank you!',
    freePlanSub: (total: number) =>
      `Unlock all ${total} exercises, zone breaks and streaks — or restore a purchase.`,
    privacy: 'Privacy Policy',
    contact: 'Contact',
  },

  timer: {
    yourSession: 'Your Session',
    customPro: 'Custom timer · Pro',
    focus: 'Focus',
    break: 'Break',
    deepWork: 'deep work',
    movesHint: (moves: number, secs: number) => `${moves} moves × ${secs}s`,
    minHint: (hint: string) => `min · ${hint}`,
    freeTitle: (work: number) => `${work} min focus`,
    freeSub: (brk: number, moves: number) => `then a ${brk}-minute reset · ${moves} moves`,
    decrease: (label: string) => `Decrease ${label}`,
    increase: (label: string) => `Increase ${label}`,
    valueLabel: (label: string, value: number) => `${label} ${value} minutes`,
  },

  streak: {
    title: 'Recovery Streak',
    activeDays: (n: number) => `${n} active day${n === 1 ? '' : 's'}`,
    lastWeeks: (n: number) => `last ${n} weeks`,
    unlock: 'Unlock streak tracking',
  },

  paywall: {
    defaultTitle: 'Unlock Full Recovery',
    defaultBody: 'Every exercise, every zone — one payment, no subscription.',
    defaultDismiss: 'Not now',
    introTitle: 'The basics are free. For good.',
    introBody: (work: number, brk: number, free: number) =>
      `${work}-minute focus, ${brk}-minute breaks and ${free} rotating exercises cost nothing, ever. Pro makes Sustain fit your day — one payment, no subscription.`,
    introDismiss: 'Continue with Free',
    features: (total: number, free: number) => [
      'Custom timer — set your own focus and break length',
      'Targeted zone breaks — pick Neck, Hips, or Full Body on demand',
      `All ${total} exercises — free rotates ${free}`,
      'Recovery streak tracking',
    ],
    productLabel: 'Lifetime',
    productDescription: 'One-time payment. Yours forever.',
    productBadge: 'Best Value',
    upgrade: 'Upgrade to Pro',
    restore: 'Restore Purchases',
    purchaseFailed: 'Purchase failed',
    restoreFailed: 'Restore failed',
    restoredTitle: 'Pro restored',
    restoredBody: 'Welcome back — everything is unlocked.',
    nothingTitle: 'Nothing to restore',
    nothingBody: 'No previous Pro purchase was found for this account.',
    details: 'Details',
    ok: 'OK',
    errNetwork: 'No connection. Check your internet and try again.',
    errPending: 'Your payment is pending approval. Pro unlocks as soon as it goes through.',
    errNotAllowed: 'Purchases are disabled on this device (check Screen Time restrictions).',
    errDefault: (code: string) =>
      `Purchases are unavailable right now. Please try again later. (code ${code})`,
  },

  focus: {
    modeLabel: (work: number) => `${work}-min focus`,
    notifTitle: 'Great job, buddy 💪',
    notifBody: (brk: number) => `Now give back to your body — your ${brk}-minute reset is ready.`,
    breakTime: '// BREAK TIME',
    deepWorkComplete: 'Deep work complete',
    breakBody: (moves: number, brk: number) =>
      `Step away from the keyboard and grab your mat. ${moves} moves, about ${brk} minutes, then back at it.`,
    startRecovery: 'Start Recovery',
    phaseWork: '// DEEP WORK',
    phaseBreak: '// BREAK',
    remaining: (min: number) => `${min} minutes remaining`,
    endSession: 'End session',
    pause: 'Pause',
    resume: 'Resume',
    notificationsOff:
      'Notifications are off — keep this screen open, or tap to turn them on so the break can find you.',
    channelName: 'Session alerts',
  },

  breakVideo: {
    rewind: (s: number) => `Rewind ${s} seconds`,
    skipAhead: (s: number) => `Skip ahead ${s} seconds`,
    pauseExercise: 'Pause exercise',
    resumeExercise: 'Resume exercise',
    progress: (i: number, n: number, s: number) => `Exercise ${i} of ${n}, ${s} seconds left`,
    endBreak: 'End break',
    finish: 'Finish',
    next: 'Next Exercise',
  },

  breakComplete: {
    label: '// RECOVERY COMPLETE',
    title: 'Great job',
    backToWork: (work: number) => `Back to Work — ${work} min`,
    orDashboard: 'Or just go to the dashboard',
    backToDashboard: 'Back to Dashboard',
  },
};

const ru: typeof en = {
  disclaimer:
    'Sustain — не медицинская рекомендация. Если движение вызывает боль, остановитесь и посоветуйтесь с физиотерапевтом или врачом.',

  onboarding: {
    skip: 'Пропустить',
    continue: 'Продолжить',
    goToDashboard: 'Перейти на главный экран',
    minFocus: 'мин фокус',
    minMove: 'мин движение',
    step1Title: 'Пусть тело снова двигается',
    step1Body: (work, brk) =>
      `${ruMinutes(work)} фокуса. ${ruMinutes(brk)} движения. И снова. Small flows for big glows.`,
    step2Title: 'Настоящая мобильность, на полу',
    step2Body: (moves) =>
      `${ruMoves(moves)} за перерыв — повторяйте за видео. Нужен коврик и немного места, а звуковой сигнал подскажет, когда переходить к следующему.`,
    step3Title: 'Мы напомним, когда пора',
    step3Body:
      'Когда фокус-сессия закончится, уведомление сразу откроет перерыв. Больше ни для чего уведомления мы не используем.',
    step4Title: 'Сначала попробуйте',
    step4Body: (brk) =>
      `Таймер не нужен. Сделайте разминку на ${ruMinutes(brk)} прямо сейчас — так выглядит каждый перерыв.`,
    step4Cta: 'Начать первую разминку',
  },

  dashboard: {
    today: (n) => `${n} сегодня`,
    tryTitle: (brk) => `Впервые здесь? Попробуйте разминку на ${ruMinutes(brk)}`,
    tryBody: 'Три упражнения на полу вместе с видео — так выглядит каждый перерыв.',
    startFocus: 'Начать фокус',
    startSub: (work, brk) => `${work} мин работы → ${brk} мин разминки`,
    quickRelief: 'Быстрая разминка по зонам',
    quickReliefSub: 'Затекло прямо сейчас? Без таймера — сразу к нужной зоне.',
    proPlan: 'Sustain Pro · навсегда',
    freePlan: 'Бесплатный план',
    proPlanSub: 'Все упражнения и зоны открыты. Спасибо!',
    freePlanSub: (total) =>
      `Откройте все ${total} упражнений, перерывы по зонам и серию — или восстановите покупку.`,
    privacy: 'Конфиденциальность',
    contact: 'Написать нам',
  },

  timer: {
    yourSession: 'Ваша сессия',
    customPro: 'Свой таймер · Pro',
    focus: 'Фокус',
    break: 'Перерыв',
    deepWork: 'работа',
    movesHint: (moves, secs) => `${moves} упр. × ${secs} с`,
    minHint: (hint) => `мин · ${hint}`,
    freeTitle: (work) => `${work} мин фокуса`,
    freeSub: (brk, moves) => `затем ${brk} мин разминки · ${ruMoves(moves)}`,
    decrease: (label) => `${label}: меньше`,
    increase: (label) => `${label}: больше`,
    valueLabel: (label, value) => `${label}: ${ruMinutes(value)}`,
  },

  streak: {
    title: 'Серия восстановления',
    activeDays: (n) => `${n} ${ruPlural(n, 'активный день', 'активных дня', 'активных дней')}`,
    lastWeeks: (n) => `последние ${n} ${ruPlural(n, 'неделя', 'недели', 'недель')}`,
    unlock: 'Открыть отслеживание серии',
  },

  paywall: {
    defaultTitle: 'Откройте всё',
    defaultBody: 'Все упражнения, все зоны — один платёж, без подписки.',
    defaultDismiss: 'Не сейчас',
    introTitle: 'Основное — бесплатно. Навсегда.',
    introBody: (work, brk, free) =>
      `Фокус по ${ruMinutes(work)}, перерывы по ${ruMinutes(brk)} и ${ruMoves(free)} в ротации — бесплатно, всегда. Pro подстраивает Sustain под ваш день — один платёж, без подписки.`,
    introDismiss: 'Продолжить бесплатно',
    features: (total, free) => [
      'Свой таймер — длину фокуса и перерыва задаёте вы',
      'Перерывы по зонам — шея, бёдра или всё тело, когда нужно',
      `Все ${total} упражнений — в бесплатной версии ${free} в ротации`,
      'Отслеживание серии восстановления',
    ],
    productLabel: 'Навсегда',
    productDescription: 'Один платёж. Ваше навсегда.',
    productBadge: 'Выгоднее всего',
    upgrade: 'Перейти на Pro',
    restore: 'Восстановить покупки',
    purchaseFailed: 'Покупка не удалась',
    restoreFailed: 'Не удалось восстановить',
    restoredTitle: 'Pro восстановлен',
    restoredBody: 'С возвращением — всё открыто.',
    nothingTitle: 'Нечего восстанавливать',
    nothingBody: 'Для этого аккаунта не найдено покупок Pro.',
    details: 'Подробнее',
    ok: 'OK',
    errNetwork: 'Нет соединения. Проверьте интернет и попробуйте ещё раз.',
    errPending: 'Платёж ожидает подтверждения. Pro откроется, как только он пройдёт.',
    errNotAllowed: 'Покупки на этом устройстве запрещены (проверьте ограничения «Экранного времени»).',
    errDefault: (code) => `Покупки сейчас недоступны. Попробуйте позже. (код ${code})`,
  },

  focus: {
    modeLabel: (work) => `Фокус ${work} мин`,
    notifTitle: 'Отличная работа 💪',
    notifBody: (brk) => `Теперь позаботьтесь о теле — разминка на ${ruMinutes(brk)} готова.`,
    breakTime: '// ВРЕМЯ ПЕРЕРЫВА',
    deepWorkComplete: 'Работа сделана',
    breakBody: (moves, brk) =>
      `Отойдите от клавиатуры и возьмите коврик. ${ruMoves(moves)}, около ${ruMinutes(brk)} — и обратно к делу.`,
    startRecovery: 'Начать разминку',
    phaseWork: '// ГЛУБОКАЯ РАБОТА',
    phaseBreak: '// ПЕРЕРЫВ',
    remaining: (min) => `Осталось ${ruMinutes(min)}`,
    endSession: 'Завершить сессию',
    pause: 'Пауза',
    resume: 'Продолжить',
    notificationsOff:
      'Уведомления выключены — держите этот экран открытым или нажмите, чтобы включить их, и перерыв вас найдёт.',
    channelName: 'Напоминания о сессиях',
  },

  breakVideo: {
    rewind: (s) => `Назад на ${s} секунд`,
    skipAhead: (s) => `Вперёд на ${s} секунд`,
    pauseExercise: 'Поставить упражнение на паузу',
    resumeExercise: 'Продолжить упражнение',
    progress: (i, n, s) => `Упражнение ${i} из ${n}, осталось ${s} с`,
    endBreak: 'Завершить перерыв',
    finish: 'Готово',
    next: 'Следующее упражнение',
  },

  breakComplete: {
    label: '// РАЗМИНКА ЗАВЕРШЕНА',
    title: 'Отличная работа',
    backToWork: (work) => `Обратно к работе — ${work} мин`,
    orDashboard: 'Или просто на главный экран',
    backToDashboard: 'На главный экран',
  },
};

/** All UI strings for the detected language. */
export const S = LANG === 'ru' ? ru : en;
