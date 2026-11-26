import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Purchases, { PURCHASES_ERROR_CODE } from 'react-native-purchases';
import { usePurchases, PRODUCT_CATALOG } from '@/hooks/usePurchases';
import { FREE_BREAK_MINUTES, FREE_WORK_MINUTES } from '@/constants/timer';
import { EXERCISES, FREE_EXERCISES } from '@/constants/exercises';

interface PaywallModalProps {
  visible: boolean;
  onClose: () => void;
  /** `intro` — the one-time offer right after onboarding: explains what stays
   * free before pitching Pro, and closes with "Continue with Free". */
  context?: 'default' | 'intro';
}

const COPY = {
  default: {
    title: 'Unlock Full Recovery',
    body: 'Every exercise, every zone — one payment, no subscription.',
    dismiss: 'Not now',
  },
  intro: {
    title: 'The basics are free. For good.',
    body: `${FREE_WORK_MINUTES}-minute focus, ${FREE_BREAK_MINUTES}-minute breaks and ${FREE_EXERCISES.length} rotating exercises cost nothing, ever. Pro makes Sustain fit your day — one payment, no subscription.`,
    dismiss: 'Continue with Free',
  },
} as const;

const PRO_FEATURES = [
  'Custom timer — set your own focus and break length',
  'Targeted zone breaks — pick Neck, Hips, or Full Body on demand',
  `All ${EXERCISES.length} exercises — free rotates ${FREE_EXERCISES.length}`,
  'Recovery streak tracking',
];

/** RevenueCat reports a dismissed payment sheet as an error — that's not a failure. */
function isUserCancelled(err: unknown): boolean {
  const e = err as { code?: string; userCancelled?: boolean | null } | null;
  return (
    e?.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR ||
    e?.userCancelled === true
  );
}

/**
 * RevenueCat's raw messages are written for developers ("There is an issue
 * with your configuration…"). Show those only in dev builds.
 */
function errorMessage(err: unknown): string {
  const e = err as { code?: string; message?: string } | null;
  if (__DEV__ && e?.message) return e.message;
  switch (e?.code) {
    case PURCHASES_ERROR_CODE.NETWORK_ERROR:
    case PURCHASES_ERROR_CODE.OFFLINE_CONNECTION_ERROR:
      return 'No connection. Check your internet and try again.';
    case PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR:
      return 'Your payment is pending approval. Pro unlocks as soon as it goes through.';
    case PURCHASES_ERROR_CODE.PURCHASE_NOT_ALLOWED_ERROR:
      return 'Purchases are disabled on this device (check Screen Time restrictions).';
    default:
      // The code lets a support email (or a screenshot) pin down the cause.
      return `Purchases are unavailable right now. Please try again later. (code ${e?.code ?? 'unknown'})`;
  }
}

/**
 * Friendly message first; the raw RevenueCat text (which names the exact
 * misconfiguration) sits behind "Details" for debugging and support.
 */
async function showError(title: string, err: unknown) {
  const e = err as { message?: string; underlyingErrorMessage?: string } | null;
  // The app user ID lets support look up exactly what this device was served.
  const appUserId = await Purchases.getAppUserID().catch(() => null);
  const details = [
    e?.message,
    e?.underlyingErrorMessage,
    appUserId && `App User ID: ${appUserId}`,
  ]
    .filter(Boolean)
    .join('\n\n');
  Alert.alert(
    title,
    errorMessage(err),
    details && !__DEV__
      ? [
          { text: 'Details', onPress: () => Alert.alert('Details', details) },
          { text: 'OK', style: 'cancel' },
        ]
      : undefined,
  );
}

export function PaywallModal({ visible, onClose, context = 'default' }: PaywallModalProps) {
  const copy = COPY[context];
  const {
    purchase,
    restore,
    lifetimePrice,
    lifetimePriceUnavailable,
    reloadLifetimePrice,
  } = usePurchases();
  const [loading, setLoading] = useState(false);
  const product = PRODUCT_CATALOG[0];

  // The launch-time fetch may have failed (offline, store not ready) — retry.
  useEffect(() => {
    if (visible && !lifetimePrice) reloadLifetimePrice();
  }, [visible, lifetimePrice, reloadLifetimePrice]);

  const handlePurchase = async () => {
    setLoading(true);
    try {
      const result = await purchase(product.id);
      if (result.success) onClose();
    } catch (err) {
      if (!isUserCancelled(err)) showError('Purchase failed', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    setLoading(true);
    try {
      const restored = await restore();
      if (restored) {
        Alert.alert('Pro restored', 'Welcome back — everything is unlocked.');
        onClose();
      } else {
        Alert.alert('Nothing to restore', 'No previous Pro purchase was found for this account.');
      }
    } catch (err) {
      showError('Restore failed', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end bg-black/70">
        <View className="bg-surface-raised rounded-t-3xl px-6 pt-8 pb-12">
          {/* Header */}
          <View className="mb-6">
            <Text className="font-mono text-neon-green text-xs tracking-widest uppercase mb-2">
              // SUSTAIN PRO
            </Text>
            <Text className="text-white text-2xl font-bold mb-2">
              {copy.title}
            </Text>
            <Text className="text-muted text-base leading-6">
              {copy.body}
            </Text>
          </View>

          {/* Pro Features */}
          <View className="bg-surface-overlay rounded-2xl p-4 mb-6">
            {PRO_FEATURES.map((feature) => (
              <View key={feature} className="flex-row items-center py-2">
                <Text className="text-neon-green text-sm mr-3">+</Text>
                <Text className="text-white text-sm flex-1">{feature}</Text>
              </View>
            ))}
          </View>

          {/* Product — Lifetime only for v1 */}
          <View className="flex-row items-center justify-between rounded-xl border-2 border-neon-green bg-neon-green/10 p-4 mb-6">
            <View className="flex-1">
              <View className="flex-row items-center gap-2">
                <Text className="font-bold text-base text-neon-green">
                  {product.label}
                </Text>
                {product.badge && (
                  <View className="bg-neon-green/20 rounded-full px-2 py-0.5">
                    <Text className="text-neon-green text-[10px] font-bold uppercase">
                      {product.badge}
                    </Text>
                  </View>
                )}
              </View>
              <Text className="text-muted text-xs mt-1">
                {product.description}
              </Text>
            </View>
            {lifetimePrice ? (
              <Text className="font-mono text-base text-neon-green">
                {lifetimePrice}
              </Text>
            ) : lifetimePriceUnavailable ? (
              <Text className="font-mono text-base text-muted">—</Text>
            ) : (
              <ActivityIndicator color="#00FF88" />
            )}
          </View>

          {/* CTA */}
          <Pressable
            onPress={handlePurchase}
            disabled={loading}
            accessibilityRole="button"
            className="bg-neon-green rounded-xl py-4 items-center mb-3 active:opacity-80"
          >
            {loading ? (
              <ActivityIndicator color="#0A0A0F" />
            ) : (
              <Text className="text-surface font-bold text-base">
                Upgrade to Pro
              </Text>
            )}
          </Pressable>

          {/* Dismiss — as easy to find as the upgrade button */}
          <Pressable onPress={onClose} accessibilityRole="button" className="py-3 items-center active:opacity-70">
            <Text className="text-white text-base font-semibold">{copy.dismiss}</Text>
          </Pressable>
          <Pressable
            onPress={handleRestore}
            disabled={loading}
            accessibilityRole="button"
            className="items-center mt-1"
          >
            <Text className="text-muted text-xs underline">Restore Purchases</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
