import { useProStore, RC_PRODUCTS, type RCProductId } from '@/stores/useProStore';
import { isRevenueCatConfigured } from '@/constants/revenueCat';

/**
 * v1 ships with a single Lifetime IAP — subscriptions need server
 * notifications configured in RevenueCat/App Store Connect, which is a
 * follow-up once Lifetime is proven out.
 */
export const PRODUCT_CATALOG = [
  {
    id: RC_PRODUCTS.LIFETIME,
    label: 'Lifetime',
    /** Shown only by the dev mock — real builds use the store's localized price. */
    mockPrice: '$19.99',
    description: 'One-time payment. Yours forever.',
    badge: 'Best Value',
  },
] as const;

/**
 * Convenience hook that wraps the Zustand store with a RevenueCat-shaped API.
 */
export function usePurchases() {
  const isPro = useProStore((s) => s.isPro);
  const purchasePro = useProStore((s) => s.purchasePro);
  const restorePurchases = useProStore((s) => s.restorePurchases);
  const lifetimePrice = useProStore((s) => s.lifetimePrice);
  const lifetimePriceUnavailable = useProStore((s) => s.lifetimePriceUnavailable);
  const loadLifetimePrice = useProStore((s) => s.loadLifetimePrice);

  const purchase = async (productId: RCProductId) => {
    const result = await purchasePro(productId);
    return result;
  };

  return {
    isPro,
    products: PRODUCT_CATALOG,
    /** Localized price string, or null while the store hasn't answered yet. */
    lifetimePrice: isRevenueCatConfigured
      ? lifetimePrice
      : __DEV__
        ? PRODUCT_CATALOG[0].mockPrice
        : null,
    /** The store answered but has no Lifetime product (or the request failed). */
    lifetimePriceUnavailable: isRevenueCatConfigured ? lifetimePriceUnavailable : !__DEV__,
    reloadLifetimePrice: loadLifetimePrice,
    purchase,
    restore: restorePurchases,
  };
}
