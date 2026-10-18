import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * RevenueCat wiring. Keys come from app.config.js (see there for where each
 * one lives). Dashboard setup the client code relies on:
 *   1. Entitlement with identifier exactly "sustain_focus_stretch_pro".
 *   2. Offering "default", marked Current, with a package of type
 *      "Lifetime" ($rc_lifetime) — the code reads `offerings.current.lifetime`.
 *   3. Attach the Lifetime product of every store (Test Store now, App Store
 *      later) to both that entitlement and that same package.
 *
 * Without a key, dev builds fall back to the local mock so the app keeps
 * working end-to-end. Release builds (TestFlight included) refuse to
 * purchase instead of unlocking for free.
 */
export const PRO_ENTITLEMENT_ID = 'sustain_focus_stretch_pro';

const extra = (Constants.expoConfig?.extra?.revenueCat ?? {}) as {
  iosApiKey?: string;
  androidApiKey?: string;
};

export const REVENUECAT_API_KEY =
  Platform.OS === 'ios' ? extra.iosApiKey : extra.androidApiKey;

// The SDK shows an alert and crashes any Release build configured with a
// Test Store key. If one ever leaks into a release bundle, run without
// purchases (fail closed) instead of crashing on launch.
const isTestStoreKey = REVENUECAT_API_KEY?.startsWith('test_') ?? false;

export const isRevenueCatConfigured =
  Boolean(REVENUECAT_API_KEY) && !(isTestStoreKey && !__DEV__);
