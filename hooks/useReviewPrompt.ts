import { useEffect } from 'react';
import * as StoreReview from 'expo-store-review';
import { mmkv } from '@/stores/storage';

const KEY = 'review:asked';

/** Let the "Great job" screen land before the system sheet slides over it. */
const DELAY_MS = 1500;

/**
 * Shows the native App Store rating sheet once, after the first break the
 * user actually followed. Whether it appears is up to the OS: iOS caps it at
 * three times a year and never shows it in TestFlight builds.
 */
export function useReviewPrompt(enabled: boolean) {
  useEffect(() => {
    if (!enabled || mmkv.getBoolean(KEY)) return;

    const timeout = setTimeout(async () => {
      try {
        if (!(await StoreReview.isAvailableAsync())) return;
        mmkv.set(KEY, true);
        await StoreReview.requestReview();
      } catch (err) {
        console.warn('[review] request failed', err);
      }
    }, DELAY_MS);
    return () => clearTimeout(timeout);
  }, [enabled]);
}
