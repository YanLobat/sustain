import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { usePurchases, PRODUCT_CATALOG } from '@/hooks/usePurchases';

interface PaywallModalProps {
  visible: boolean;
  onClose: () => void;
}

const PRO_FEATURES = [
  'Targeted zone breaks — pick Neck, Hips, or Full Body on demand',
  'All 18 recovery videos (free tier cycles 6)',
  'Custom work/break intervals — not just 50/25/90',
  'Recovery streak tracking',
];

export function PaywallModal({ visible, onClose }: PaywallModalProps) {
  const { purchase, restore } = usePurchases();
  const [loading, setLoading] = useState(false);
  const product = PRODUCT_CATALOG[0];

  const handlePurchase = async () => {
    setLoading(true);
    try {
      const result = await purchase(product.id);
      if (result.success) onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    setLoading(true);
    try {
      await restore();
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
              // SYSTEM UPGRADE
            </Text>
            <Text className="text-white text-2xl font-bold mb-2">
              Unlock Full Recovery
            </Text>
            <Text className="text-muted text-base leading-6">
              Unlock your full system recovery for the price of one massage.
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
            <Text className="font-mono text-base text-neon-green">
              {product.price}
            </Text>
          </View>

          {/* CTA */}
          <Pressable
            onPress={handlePurchase}
            disabled={loading}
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

          {/* Secondary actions */}
          <View className="flex-row justify-center gap-6">
            <Pressable onPress={handleRestore} disabled={loading}>
              <Text className="text-muted text-xs underline">
                Restore Purchases
              </Text>
            </Pressable>
            <Pressable onPress={onClose}>
              <Text className="text-muted text-xs underline">Not now</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
