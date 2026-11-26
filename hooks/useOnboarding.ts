import { useCallback, useState } from 'react';
import { mmkv } from '@/stores/storage';
import { getCompletionCount } from '@/hooks/useStreak';
import { getLastWorkMode } from '@/hooks/useLastWorkMode';

const KEY = 'onboarding:done';
/** Set when onboarding ends; the dashboard shows the paywall once, then clears it. */
const INTRO_PAYWALL_KEY = 'onboarding:intro-paywall-pending';

/** Anyone who has already run a session or a break doesn't need the intro. */
function isOnboardingDone(): boolean {
  return (
    mmkv.getBoolean(KEY) === true ||
    getCompletionCount() > 0 ||
    getLastWorkMode() !== null
  );
}

export function useOnboarding() {
  const [done, setDone] = useState(isOnboardingDone);

  const finish = useCallback(() => {
    mmkv.set(KEY, true);
    mmkv.set(INTRO_PAYWALL_KEY, true);
    setDone(true);
  }, []);

  return { done, finish };
}

/** True once — the first time the dashboard is in view after onboarding. */
export function takeIntroPaywall(): boolean {
  if (mmkv.getBoolean(INTRO_PAYWALL_KEY) !== true) return false;
  mmkv.remove(INTRO_PAYWALL_KEY);
  return true;
}
