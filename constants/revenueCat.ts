import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * RevenueCat wiring.
 *
 * The client SDK integration is complete (see stores/useProStore.ts) — what's
 * left is account-side setup only you can do:
 *   1. Create a RevenueCat project → add the iOS app (bundle id
 *      com.yanlavryushev.sustain) → copy its public API key.
 *   2. In App Store Connect, create the Lifetime in-app-purchase product
 *      (com.yanlavryushev.sustain.pro.lifetime, or whatever id you like).
 *   3. In RevenueCat, attach that product to an Entitlement called "pro",
 *      and to a Package of type "Lifetime" inside your "default" Offering.
 *   4. Paste the API key below into app.json → extra.revenueCat.iosApiKey
 *      (or set it via `eas env` for a cleaner secret, then read it into
 *      app.config.js — app.json can't read env vars directly).
 *
 * Until a key is present, purchases fall back to the local mock so the app
 * keeps working end-to-end in dev/TestFlight without a RevenueCat account.
 */
export const PRO_ENTITLEMENT_ID = 'pro';

const extra = (Constants.expoConfig?.extra?.revenueCat ?? {}) as {
  iosApiKey?: string;
  androidApiKey?: string;
};

export const REVENUECAT_API_KEY =
  Platform.OS === 'ios' ? extra.iosApiKey : extra.androidApiKey;

export const isRevenueCatConfigured = Boolean(REVENUECAT_API_KEY);
