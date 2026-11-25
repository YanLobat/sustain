import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import Purchases, { LOG_LEVEL, type CustomerInfo } from 'react-native-purchases';
import { zustandMMKVStorage } from './storage';
import {
  PRO_ENTITLEMENT_ID,
  REVENUECAT_API_KEY,
  isRevenueCatConfigured,
} from '@/constants/revenueCat';

// ---------------------------------------------------------------------------
// Product definitions
//
// v1 ships with Lifetime only — a one-time IAP is the simplest thing to wire
// up correctly. Annual/Monthly subscriptions come back once RevenueCat +
// App Store server notifications are configured.
// ---------------------------------------------------------------------------
export const RC_PRODUCTS = {
  // Must match the non-consumable's Product ID in App Store Connect.
  LIFETIME: 'com.yanlavryushev.sustain.pro.lifetime',
} as const;

export type RCProductId = (typeof RC_PRODUCTS)[keyof typeof RC_PRODUCTS];

interface PurchaseResult {
  success: boolean;
  productId: RCProductId;
  transactionDate: string;
}

// ---------------------------------------------------------------------------
// Store shape
// ---------------------------------------------------------------------------
interface ProState {
  /** Whether the user has an active Pro entitlement. */
  isPro: boolean;
  /** Timestamp (ISO) of when the user purchased, if ever. */
  purchasedAt: string | null;
  /** The product the user purchased. */
  activeProductId: RCProductId | null;
  /** Whether the RevenueCat SDK has finished its one-time configure() call. */
  rcInitialized: boolean;
  /** Localized Lifetime price from the store ("19,99 €"), once offerings load. */
  lifetimePrice: string | null;
  /** The last offerings fetch came back without a Lifetime product. */
  lifetimePriceUnavailable: boolean;

  // Actions
  purchasePro: (productId: RCProductId) => Promise<PurchaseResult>;
  restorePurchases: () => Promise<boolean>;
  /** Call once on app startup. No-ops if no RevenueCat key is configured. */
  initRevenueCat: () => Promise<void>;
  /** (Re)fetch the Lifetime price — the paywall retries it on open. */
  loadLifetimePrice: () => Promise<void>;
  /** Re-read the entitlement from RevenueCat, bypassing its cache. */
  refreshEntitlement: () => Promise<boolean>;
  /** Escape hatch for dev/testing — toggle entitlement without purchase flow. */
  _devSetPro: (value: boolean) => void;
}

function applyCustomerInfo(
  info: CustomerInfo,
  set: (partial: Partial<ProState>) => void,
) {
  const entitlement = info.entitlements.active[PRO_ENTITLEMENT_ID];
  set({
    isPro: Boolean(entitlement),
    purchasedAt: entitlement?.latestPurchaseDate ?? null,
    activeProductId: entitlement
      ? (RC_PRODUCTS.LIFETIME as RCProductId)
      : null,
  });
}

/**
 * Right after a purchase or restore, RevenueCat can answer before it has
 * processed Apple's receipt (common in sandbox), so the first CustomerInfo
 * lacks the entitlement and Pro only showed up after a relaunch. Re-fetch a
 * few times, bypassing the cache, before giving up.
 */
async function fetchEntitlementWithRetry(
  set: (partial: Partial<ProState>) => void,
  get: () => ProState,
  attempts = 3,
): Promise<boolean> {
  for (let i = 0; i < attempts && !get().isPro; i++) {
    await new Promise((r) => setTimeout(r, 1500));
    await Purchases.invalidateCustomerInfoCache();
    applyCustomerInfo(await Purchases.getCustomerInfo(), set);
  }
  return get().isPro;
}

/**
 * The local mock only ever runs in dev builds. A release build without a
 * RevenueCat key must fail closed — otherwise "Upgrade" hands out Pro for free.
 */
function assertMockAllowed() {
  if (!__DEV__) {
    throw new Error('Purchases are unavailable right now. Please try again later.');
  }
}

// ---------------------------------------------------------------------------
// Store implementation
// ---------------------------------------------------------------------------
export const useProStore = create<ProState>()(
  persist(
    (set, get) => ({
      isPro: false,
      purchasedAt: null,
      activeProductId: null,
      rcInitialized: false,
      lifetimePrice: null,
      lifetimePriceUnavailable: false,

      initRevenueCat: async () => {
        if (!isRevenueCatConfigured || get().rcInitialized) return;

        try {
          if (__DEV__) await Purchases.setLogLevel(LOG_LEVEL.WARN);
          Purchases.configure({ apiKey: REVENUECAT_API_KEY! });
          Purchases.addCustomerInfoUpdateListener((info) =>
            applyCustomerInfo(info, set),
          );
          const info = await Purchases.getCustomerInfo();
          applyCustomerInfo(info, set);
        } catch (err) {
          console.warn('[RevenueCat] init failed', err);
        } finally {
          set({ rcInitialized: true });
        }
        await get().loadLifetimePrice();
      },

      loadLifetimePrice: async () => {
        if (!isRevenueCatConfigured || !get().rcInitialized) return;
        try {
          const offerings = await Purchases.getOfferings();
          const price = offerings.current?.lifetime?.product.priceString ?? null;
          set({ lifetimePrice: price, lifetimePriceUnavailable: price === null });
        } catch (err) {
          console.warn('[RevenueCat] offerings failed', err);
          set({ lifetimePriceUnavailable: true });
        }
      },

      refreshEntitlement: async () => {
        if (!isRevenueCatConfigured || !get().rcInitialized) return get().isPro;
        try {
          await Purchases.invalidateCustomerInfoCache();
          applyCustomerInfo(await Purchases.getCustomerInfo(), set);
        } catch (err) {
          console.warn('[RevenueCat] refresh failed', err);
        }
        return get().isPro;
      },

      purchasePro: async (productId) => {
        if (isRevenueCatConfigured) {
          const offerings = await Purchases.getOfferings();
          const lifetimePackage = offerings.current?.lifetime;
          if (!lifetimePackage) {
            throw Object.assign(
              new Error('No Lifetime package configured on the RevenueCat "default" offering.'),
              { code: 'no-lifetime-package' },
            );
          }
          const { customerInfo } = await Purchases.purchasePackage(lifetimePackage);
          applyCustomerInfo(customerInfo, set);
          const success = await fetchEntitlementWithRetry(set, get);

          const now = new Date().toISOString();
          return { success, productId, transactionDate: now };
        }

        // -------------------------------------------------------------
        // Mock fallback — dev builds only, until a RevenueCat API key is
        // configured. Simulates a 1.5s delay and always succeeds.
        // -------------------------------------------------------------
        assertMockAllowed();
        await new Promise((r) => setTimeout(r, 1500));

        const now = new Date().toISOString();
        set({ isPro: true, purchasedAt: now, activeProductId: productId });

        return { success: true, productId, transactionDate: now };
      },

      restorePurchases: async () => {
        if (isRevenueCatConfigured) {
          const info = await Purchases.restorePurchases();
          applyCustomerInfo(info, set);
          return fetchEntitlementWithRetry(set, get);
        }

        // Mock restore — no server to check, so there's nothing to restore.
        assertMockAllowed();
        await new Promise((r) => setTimeout(r, 1000));
        return false;
      },

      _devSetPro: (value) =>
        set({
          isPro: value,
          purchasedAt: value ? new Date().toISOString() : null,
          activeProductId: value ? RC_PRODUCTS.LIFETIME : null,
        }),
    }),
    {
      name: 'pro-entitlement',
      storage: createJSONStorage(() => zustandMMKVStorage),
      // Don't persist rcInitialized — RevenueCat itself must reconfigure
      // fresh on every cold start; entitlement flags persist as a cache.
      partialize: (state) => ({
        isPro: state.isPro,
        purchasedAt: state.purchasedAt,
        activeProductId: state.activeProductId,
      }),
    },
  ),
);
