import { mmkv } from '@/stores/storage';

/** Free plan: one standard session, no settings. */
export const FREE_WORK_MINUTES = 45;
export const FREE_BREAK_MINUTES = 2;

/** Pro custom timer bounds. */
export const WORK_MINUTES = { min: 10, max: 120, step: 5 } as const;
export const BREAK_MINUTES = { min: 2, max: 6, step: 1 } as const;

export interface TimerSettings {
  workMinutes: number;
  breakMinutes: number;
}

/** How a break of a given length is split into follow-along exercises. */
export interface BreakPlan {
  minutes: number;
  moves: number;
  /** Per exercise — the clip loops until it runs out. */
  secondsPerMove: number;
}

/**
 * 2 min → 3 × 40s, 3 → 4 × 45s, 4 → 6 × 40s, 5 → 6 × 50s, 6 → 6 × 60s.
 * Never fewer than 3 moves, never more than 6 (the free pool; zones hold 4–8),
 * and 40–60s each: long enough to get into position and hold.
 */
export function breakPlan(minutes: number): BreakPlan {
  const moves = Math.min(6, Math.max(3, Math.floor(minutes * 1.5)));
  return { minutes, moves, secondsPerMove: Math.round((minutes * 60) / moves) };
}

const KEY = 'timer_settings';

function clamp(value: number, { min, max }: { min: number; max: number }): number {
  return Math.min(max, Math.max(min, value));
}

/** The Pro user's saved custom timer (defaults to the free plan's values). */
export function getCustomTimer(): TimerSettings {
  const fallback = { workMinutes: FREE_WORK_MINUTES, breakMinutes: FREE_BREAK_MINUTES };
  const raw = mmkv.getString(KEY);
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return {
      workMinutes: clamp(Number(parsed.workMinutes) || fallback.workMinutes, WORK_MINUTES),
      breakMinutes: clamp(Number(parsed.breakMinutes) || fallback.breakMinutes, BREAK_MINUTES),
    };
  } catch {
    return fallback;
  }
}

export function saveCustomTimer(settings: TimerSettings) {
  mmkv.set(KEY, JSON.stringify(settings));
}

/** What applies right now: Pro gets their custom timer, free gets 45 / 2. */
export function getTimerSettings(isPro: boolean): TimerSettings {
  return isPro
    ? getCustomTimer()
    : { workMinutes: FREE_WORK_MINUTES, breakMinutes: FREE_BREAK_MINUTES };
}
