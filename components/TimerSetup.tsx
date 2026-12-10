import React from 'react';
import { View, Text, Pressable } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { clsx } from 'clsx';
import {
  BREAK_MINUTES,
  WORK_MINUTES,
  breakPlan,
  type TimerSettings,
} from '@/constants/timer';
import { S } from '@/i18n';

const T = S.timer;

interface TimerSetupProps {
  isPro: boolean;
  settings: TimerSettings;
  onChange: (settings: TimerSettings) => void;
  onLockedPress: () => void;
}

interface StepperProps {
  label: string;
  value: number;
  hint: string;
  range: { min: number; max: number; step: number };
  onChange: (value: number) => void;
}

function Stepper({ label, value, hint, range, onChange }: StepperProps) {
  const canDec = value - range.step >= range.min;
  const canInc = value + range.step <= range.max;
  return (
    <View className="flex-1 bg-surface-raised rounded-xl p-3 items-center">
      <Text className="text-muted text-[10px] font-mono uppercase tracking-wider pr-1">
        {label}
      </Text>
      <View className="flex-row items-center justify-between w-full mt-1">
        <Pressable
          onPress={() => canDec && onChange(value - range.step)}
          disabled={!canDec}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={T.decrease(label)}
          className={clsx('w-9 h-9 rounded-full items-center justify-center bg-surface-overlay', !canDec && 'opacity-30')}
        >
          <FontAwesome name="minus" size={12} color="#FFFFFF" />
        </Pressable>
        <Text
          className="text-white font-mono text-2xl"
          accessibilityLabel={T.valueLabel(label, value)}
        >
          {value}
        </Text>
        <Pressable
          onPress={() => canInc && onChange(value + range.step)}
          disabled={!canInc}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={T.increase(label)}
          className={clsx('w-9 h-9 rounded-full items-center justify-center bg-surface-overlay', !canInc && 'opacity-30')}
        >
          <FontAwesome name="plus" size={12} color="#FFFFFF" />
        </Pressable>
      </View>
      <Text className="text-muted text-[10px] mt-1">{T.minHint(hint)}</Text>
    </View>
  );
}

/** Free: the standard 45 / 2 session. Pro: custom focus and break length. */
export function TimerSetup({ isPro, settings, onChange, onLockedPress }: TimerSetupProps) {
  const plan = breakPlan(settings.breakMinutes);

  return (
    <View className="mb-6">
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-muted text-xs uppercase tracking-wider pr-1 font-mono">
          {T.yourSession}
        </Text>
        {!isPro && (
          <Pressable
            onPress={onLockedPress}
            accessibilityRole="button"
            className="flex-row items-center gap-1.5 bg-neon-amber/20 rounded-full px-2.5 py-1 active:opacity-70"
          >
            <FontAwesome name="lock" size={10} color="#FFB800" />
            <Text className="text-neon-amber text-[10px] font-bold uppercase tracking-wider">
              {T.customPro}
            </Text>
          </Pressable>
        )}
      </View>

      {isPro ? (
        <View className="flex-row gap-2">
          <Stepper
            label={T.focus}
            value={settings.workMinutes}
            hint={T.deepWork}
            range={WORK_MINUTES}
            onChange={(workMinutes) => onChange({ ...settings, workMinutes })}
          />
          <Stepper
            label={T.break}
            value={settings.breakMinutes}
            hint={T.movesHint(plan.moves, plan.secondsPerMove)}
            range={BREAK_MINUTES}
            onChange={(breakMinutes) => onChange({ ...settings, breakMinutes })}
          />
        </View>
      ) : (
        <View className="flex-row items-center rounded-xl p-4 border-2 border-neon-green bg-neon-green/10">
          <View className="flex-1">
            <Text className="text-white font-bold text-base">
              {T.freeTitle(settings.workMinutes)}
            </Text>
            <Text className="text-muted text-xs mt-0.5">
              {T.freeSub(settings.breakMinutes, plan.moves)}
            </Text>
          </View>
          <FontAwesome name="clock-o" size={22} color="#00FF88" />
        </View>
      )}
    </View>
  );
}
