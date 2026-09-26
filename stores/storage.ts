import { createMMKV } from 'react-native-mmkv';
import type { StateStorage } from 'zustand/middleware';

export const mmkv = createMMKV({ id: 'sustain-storage' });

/**
 * Zustand-compatible StateStorage adapter backed by MMKV.
 * Synchronous under the hood — MMKV never blocks the JS thread meaningfully.
 */
export const zustandMMKVStorage: StateStorage = {
  getItem: (key: string) => mmkv.getString(key) ?? null,
  setItem: (key: string, value: string) => mmkv.set(key, value),
  removeItem: (key: string) => { mmkv.remove(key); },
};
