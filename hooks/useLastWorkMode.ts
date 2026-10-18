import { mmkv } from '@/stores/storage';

const KEY = 'last_work_mode';

export interface LastWorkMode {
  workMinutes: string;
  modeLabel: string;
  [key: string]: string;
}

/** Remembers the most recently started work session, so a finished break
 * can offer a one-tap "back to the same timer" instead of making the user
 * re-pick a mode on the dashboard. */
export function saveLastWorkMode(mode: LastWorkMode) {
  mmkv.set(KEY, JSON.stringify(mode));
}

export function getLastWorkMode(): LastWorkMode | null {
  const raw = mmkv.getString(KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.workMinutes === 'string') {
      return { workMinutes: parsed.workMinutes, modeLabel: parsed.modeLabel ?? 'Focus Mode' };
    }
    return null;
  } catch {
    return null;
  }
}
