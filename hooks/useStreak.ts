import { useCallback, useState } from 'react';
import { mmkv } from '@/stores/storage';

const KEY = 'streak:completions';

/** "YYYY-MM-DD" in the device's local timezone. */
function dayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function todayKey(): string {
  return dayKey(new Date());
}

/** Raw list of completion timestamps (ISO strings), one per finished break. */
function loadCompletions(): string[] {
  const raw = mmkv.getString(KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Unique days a break was completed on — what the activity grid renders. */
function loadStreakDates(): string[] {
  return [...new Set(loadCompletions().map((iso) => dayKey(new Date(iso))))];
}

/** How many breaks were completed today. */
function loadTodayCount(): number {
  const today = todayKey();
  return loadCompletions().filter((iso) => dayKey(new Date(iso)) === today).length;
}

/**
 * Local-only completed-session log — no server, no auth.
 * One ISO timestamp per finished break; today's count and the day-level
 * streak grid are both derived from it.
 */
export function useStreak() {
  const [completions, setCompletions] = useState<string[]>(() => loadCompletions());

  const recordCompletion = useCallback(() => {
    setCompletions((prev) => {
      const next = [...prev, new Date().toISOString()];
      mmkv.set(KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const todayCount = completions.filter((iso) => dayKey(new Date(iso)) === todayKey()).length;

  return { completions, todayCount, recordCompletion };
}

/** Total breaks ever completed — 0 means the user hasn't tried one yet. */
function loadCompletionCount(): number {
  return loadCompletions().length;
}

export {
  todayKey as getTodayKey,
  loadStreakDates as getStreakDates,
  loadTodayCount as getTodayCount,
  loadCompletionCount as getCompletionCount,
};
