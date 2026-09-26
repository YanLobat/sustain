import { useProStore, RC_PRODUCTS, type RCProductId } from '@/stores/useProStore';

/**
 * Product metadata that would normally come from RevenueCat / App Store.
 * Hardcoded for the mock layer.
 *
 * v1 ships with a single Lifetime IAP — subscriptions need server
 * notifications configured in RevenueCat/App Store Connect, which is a
 * follow-up once Lifetime is proven out.
 */
export const PRODUCT_CATALOG = [
  {
    id: RC_PRODUCTS.LIFETIME,
    label: 'Lifetime',
    price: '$49.99',
    description: 'One-time payment. Yours forever.',
    badge: 'Best Value',
  },
] as const;

/**
 * Convenience hook that wraps the Zustand store with a RevenueCat-shaped API.
 *
 * When we wire up real `react-native-purchases`, this hook is the only
 * file that needs to change — all consumers stay the same.
 */
export function usePurchases() {
  const isPro = useProStore((s) => s.isPro);
  const purchasePro = useProStore((s) => s.purchasePro);
  const restorePurchases = useProStore((s) => s.restorePurchases);

  const purchase = async (productId: RCProductId) => {
    const result = await purchasePro(productId);
    return result;
  };

  return {
    isPro,
    products: PRODUCT_CATALOG,
    purchase,
    restore: restorePurchases,
  };
}
