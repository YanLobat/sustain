import { useCallback, useState } from 'react';
import { mmkv } from '@/stores/storage';
import { getCompletionCount } from '@/hooks/useStreak';
import { getLastWorkMode } from '@/hooks/useLastWorkMode';

const KEY = 'onboarding:done';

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
    setDone(true);
  }, []);

  return { done, finish };
}
