import { mmkv } from '@/stores/storage';
import type { TimerPhase } from '@/types';
import * as Notifications from 'expo-notifications';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

/* ── MMKV persistence keys ─────────────────────────────────────────── */
const K = {
  TARGET: 'bg_timer:targetEndTime',
  PHASE: 'bg_timer:phase',
  TOTAL: 'bg_timer:totalSeconds',
  NOTIF: 'bg_timer:notifId',
} as const;

/* ── Public types ──────────────────────────────────────────────────── */

export interface TimerNotificationContent {
  title: string;
  body: string;
  sound?: boolean;
  data?: Record<string, unknown>;
}

export interface UseBackgroundTimerOptions {
  /** Fires once when the countdown reaches zero — even after a cold start. */
  onComplete?: () => void;
  /** If provided, a local push notification is scheduled at timer completion. */
  notification?: TimerNotificationContent;
  /**
   * Pick up the session persisted by a previous app process on mount.
   * Leave off when the caller is about to `start()` a fresh one — otherwise
   * an old, already-expired session would fire `onComplete` first.
   */
  restorePersisted?: boolean;
}

/** Android channel the session-end alert is posted to (created in _layout). */
export const TIMER_NOTIFICATION_CHANNEL = 'session-alerts';

export interface UseBackgroundTimerReturn {
  remaining: number;
  phase: TimerPhase;
  isRunning: boolean;
  /** 0 → 1 progress ratio (useful for ring / bar visualizations). */
  progress: number;
  /** Formatted "MM:SS". */
  display: string;
  start: (seconds: number, phase: TimerPhase) => Promise<void>;
  pause: () => Promise<void>;
  resume: () => Promise<void>;
  reset: () => Promise<void>;
}

/* ── Notification helpers ──────────────────────────────────────────── */

async function ensureNotifPermissions(): Promise<boolean> {
  const { status } = await Notifications.getPermissionsAsync();
  if (status === 'granted') return true;
  const { status: next } = await Notifications.requestPermissionsAsync();
  return next === 'granted';
}

/**
 * Schedule a local push notification `seconds` from now.
 * iOS delivers this at the OS level — works when backgrounded or killed.
 */
async function scheduleEndNotif(
  seconds: number,
  content: TimerNotificationContent,
): Promise<string | null> {
  if (seconds <= 0) return null;
  const granted = await ensureNotifPermissions();
  if (!granted) return null;
  return Notifications.scheduleNotificationAsync({
    content: {
      title: content.title,
      body: content.body,
      sound: content.sound ?? true,
      data: content.data,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds,
      repeats: false,
      channelId: TIMER_NOTIFICATION_CHANNEL,
    },
  });
}

async function cancelNotif(id: string | null) {
  if (id) await Notifications.cancelScheduledNotificationAsync(id);
}

/* ── MMKV persistence ──────────────────────────────────────────────── */

function persistTimer(
  target: number,
  phase: TimerPhase,
  total: number,
  notifId: string | null,
) {
  mmkv.set(K.TARGET, target);
  mmkv.set(K.PHASE, phase);
  mmkv.set(K.TOTAL, total);
  if (notifId) mmkv.set(K.NOTIF, notifId);
  else mmkv.remove(K.NOTIF);
}

export function clearPersistedTimer() {
  mmkv.remove(K.TARGET);
  mmkv.remove(K.PHASE);
  mmkv.remove(K.TOTAL);
  mmkv.remove(K.NOTIF);
}

function loadPersistedTimer(): {
  target: number;
  phase: TimerPhase;
  total: number;
  notifId: string | null;
} | null {
  const target = mmkv.getNumber(K.TARGET);
  const phase = mmkv.getString(K.PHASE) as TimerPhase | undefined;
  const total = mmkv.getNumber(K.TOTAL);
  const notifId = mmkv.getString(K.NOTIF) ?? null;

  if (target && phase && phase !== 'idle' && total) {
    return { target, phase, total, notifId };
  }
  return null;
}

/**
 * A session left behind by a previous app process (killed or evicted while
 * the countdown ran). `endedSecondsAgo` is 0 while it is still running.
 */
export function getPersistedTimer(): {
  phase: TimerPhase;
  endedSecondsAgo: number;
} | null {
  const saved = loadPersistedTimer();
  if (!saved) return null;
  return {
    phase: saved.phase,
    endedSecondsAgo: Math.max(0, Math.floor((Date.now() - saved.target) / 1000)),
  };
}

/* ── Hook ──────────────────────────────────────────────────────────── */

export function useBackgroundTimer({
  onComplete,
  notification,
  restorePersisted = false,
}: UseBackgroundTimerOptions = {}): UseBackgroundTimerReturn {
  const [remaining, setRemaining] = useState(0);
  const [phase, setPhase] = useState<TimerPhase>('idle');
  const [isRunning, setIsRunning] = useState(false);

  const totalRef = useRef(0);
  const targetRef = useRef<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const notifIdRef = useRef<string | null>(null);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const notifContentRef = useRef(notification);
  notifContentRef.current = notification;

  /* ── Clear the 1 Hz foreground-only UI refresh interval ────────── */
  const clearTick = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  /* ── Single tick — always derived from wall clock, never deltas ── */
  const tick = useCallback(() => {
    if (targetRef.current === null) return;

    const diff = Math.max(
      0,
      Math.ceil((targetRef.current - Date.now()) / 1000),
    );
    setRemaining(diff);

    if (diff <= 0) {
      clearTick();
      targetRef.current = null;
      notifIdRef.current = null;
      clearPersistedTimer();
      setIsRunning(false);
      onCompleteRef.current?.();
    }
  }, [clearTick]);

  /* ── Start the 1 Hz foreground interval ────────────────────────── */
  const startTick = useCallback(() => {
    clearTick();
    intervalRef.current = setInterval(tick, 1000);
  }, [clearTick, tick]);

  /* ── AppState: recalculate remaining when returning to foreground ─ */
  useEffect(() => {
    const handler = (next: AppStateStatus) => {
      if (next === 'active' && targetRef.current !== null) {
        tick();
        // iOS suspends JS timers — restart the UI interval.
        startTick();
      }
    };
    const sub = AppState.addEventListener('change', handler);
    return () => sub.remove();
  }, [tick, startTick]);

  /* ── Cold-start: restore timer state persisted in MMKV ─────────── */
  useEffect(() => {
    if (!restorePersisted) return;
    const saved = loadPersistedTimer();
    if (!saved) return;

    const diff = Math.max(
      0,
      Math.ceil((saved.target - Date.now()) / 1000),
    );
    totalRef.current = saved.total;
    notifIdRef.current = saved.notifId;

    if (diff <= 0) {
      clearPersistedTimer();
      setPhase(saved.phase);
      setRemaining(0);
      setIsRunning(false);
      onCompleteRef.current?.();
    } else {
      targetRef.current = saved.target;
      setPhase(saved.phase);
      setRemaining(diff);
      setIsRunning(true);
      startTick();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Cleanup interval on unmount ───────────────────────────────── */
  useEffect(() => clearTick, [clearTick]);

  /* ── Public API ──────────────────────────────────────────────────── */

  const start = useCallback(
    async (seconds: number, newPhase: TimerPhase) => {
      clearTick();
      // A session orphaned by a killed app still has its alert scheduled —
      // cancel it too, or it fires in the middle of this new session.
      await cancelNotif(notifIdRef.current ?? mmkv.getString(K.NOTIF) ?? null);

      const target = Date.now() + seconds * 1000;
      totalRef.current = seconds;
      targetRef.current = target;
      setRemaining(seconds);
      setPhase(newPhase);
      setIsRunning(true);

      const nid = notifContentRef.current
        ? await scheduleEndNotif(seconds, notifContentRef.current)
        : null;
      notifIdRef.current = nid;

      persistTimer(target, newPhase, seconds, nid);
      startTick();
    },
    [clearTick, startTick],
  );

  const pause = useCallback(async () => {
    clearTick();
    await cancelNotif(notifIdRef.current);
    notifIdRef.current = null;

    if (targetRef.current !== null) {
      const left = Math.max(
        0,
        Math.ceil((targetRef.current - Date.now()) / 1000),
      );
      setRemaining(left);
    }
    targetRef.current = null;
    setIsRunning(false);
    clearPersistedTimer();
  }, [clearTick]);

  const resume = useCallback(async () => {
    if (phase === 'idle' || isRunning) return;

    const target = Date.now() + remaining * 1000;
    targetRef.current = target;
    setIsRunning(true);

    const nid =
      notifContentRef.current && remaining > 0
        ? await scheduleEndNotif(remaining, notifContentRef.current)
        : null;
    notifIdRef.current = nid;

    persistTimer(target, phase, totalRef.current, nid);
    startTick();
  }, [phase, isRunning, remaining, startTick]);

  const reset = useCallback(async () => {
    clearTick();
    await cancelNotif(notifIdRef.current);
    notifIdRef.current = null;
    targetRef.current = null;
    totalRef.current = 0;
    clearPersistedTimer();
    setRemaining(0);
    setPhase('idle');
    setIsRunning(false);
  }, [clearTick]);

  /* ── Derived values ──────────────────────────────────────────────── */
  const progress =
    totalRef.current > 0 ? 1 - remaining / totalRef.current : 0;
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const display = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return {
    remaining,
    phase,
    isRunning,
    progress,
    display,
    start,
    pause,
    resume,
    reset,
  };
}
