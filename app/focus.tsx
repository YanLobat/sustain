import React, { useEffect, useCallback, useState } from 'react';
import { View, Text, Pressable, StatusBar } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { clsx } from 'clsx';
import { useBackgroundTimer } from '@/hooks/useBackgroundTimer';
import { saveLastWorkMode } from '@/hooks/useLastWorkMode';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function FocusScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    workMinutes: string;
    breakMinutes: string;
    modeLabel: string;
  }>();

  const workSeconds = Number(params.workMinutes) * 60;

  useKeepAwake();

  // Work timer has hit zero — waiting for the user to tap through to the
  // recovery videos (rather than auto-navigating away from them).
  const [breakReady, setBreakReady] = useState(false);

  const handleWorkComplete = useCallback(async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setBreakReady(true);
  }, []);

  const timer = useBackgroundTimer({
    onComplete: handleWorkComplete,
    notification: {
      title: 'System Overheat 🔴',
      body: `${params.modeLabel ?? 'Focus'} session complete — time for recovery.`,
      sound: true,
      data: { type: 'work-complete' },
    },
  });

  const handleStartBreak = () => {
    router.replace('/break-video');
  };

  useEffect(() => {
    if (params.workMinutes && params.breakMinutes) {
      saveLastWorkMode({
        workMinutes: params.workMinutes,
        breakMinutes: params.breakMinutes,
        modeLabel: params.modeLabel ?? 'Focus Mode',
      });
    }
    timer.start(workSeconds, 'work');
    return () => {
      timer.reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePause = async () => {
    if (timer.isRunning) {
      timer.pause();
    } else {
      timer.resume();
    }
  };

  const handleAbort = async () => {
    await timer.reset();
    router.back();
  };

  if (breakReady) {
    return (
      <View className="flex-1 bg-surface items-center justify-center px-8">
        <StatusBar barStyle="light-content" />

        <FontAwesome name="battery-quarter" size={40} color="#FF3B5C" />

        <Text className="text-neon-red font-mono text-xs tracking-widest uppercase mt-6 mb-2">
          // BREAK TIME
        </Text>
        <Text className="text-white text-2xl font-bold text-center mb-2">
          Deep work complete
        </Text>
        <Text className="text-muted text-sm text-center mb-12">
          Step away from the keyboard. Three quick recovery moves, then
          back at it.
        </Text>

        <Pressable
          onPress={handleStartBreak}
          className="bg-neon-green rounded-2xl py-5 px-10 items-center active:opacity-80"
        >
          <View className="flex-row items-center gap-3">
            <FontAwesome name="play" size={16} color="#0A0A0F" />
            <Text className="text-surface font-bold text-lg">
              Start Recovery
            </Text>
          </View>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-surface items-center justify-center">
      <StatusBar barStyle="light-content" />

      <Text className="font-mono text-neon-green text-xs tracking-widest uppercase mb-2">
        {params.modeLabel ?? 'Focus Mode'}
      </Text>

      <Text
        className={clsx(
          'text-xs uppercase tracking-wider mb-8 font-mono',
          timer.phase === 'work' ? 'text-neon-green' : 'text-neon-red',
        )}
      >
        {timer.phase === 'work' ? '// DEEP WORK' : '// BREAK'}
      </Text>

      <Text className="font-mono text-white text-8xl tracking-tighter mb-4">
        {timer.display}
      </Text>

      <View className="w-48 h-1 bg-surface-overlay rounded-full mb-12 overflow-hidden">
        <View
          className={clsx(
            'h-full rounded-full',
            timer.phase === 'work' ? 'bg-neon-green' : 'bg-neon-red',
          )}
          style={{ width: `${timer.progress * 100}%` }}
        />
      </View>

      <View className="flex-row items-center gap-8">
        <Pressable
          onPress={handleAbort}
          className="w-14 h-14 rounded-full border-2 border-surface-overlay items-center justify-center active:opacity-70"
        >
          <FontAwesome name="times" size={18} color="#6B7280" />
        </Pressable>

        <Pressable
          onPress={handlePause}
          className={clsx(
            'w-20 h-20 rounded-full items-center justify-center active:opacity-80',
            timer.isRunning ? 'bg-surface-overlay' : 'bg-neon-green',
          )}
        >
          <FontAwesome
            name={timer.isRunning ? 'pause' : 'play'}
            size={24}
            color={timer.isRunning ? '#FFFFFF' : '#0A0A0F'}
          />
        </Pressable>

        <View className="w-14 h-14" />
      </View>
    </View>
  );
}
