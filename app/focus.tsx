import React, { useEffect, useCallback, useState } from 'react';
import { View, Text, Pressable, StatusBar, Linking } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { clsx } from 'clsx';
import { getPersistedTimer, useBackgroundTimer } from '@/hooks/useBackgroundTimer';
import { saveLastWorkMode } from '@/hooks/useLastWorkMode';
import { breakPlan, getTimerSettings } from '@/constants/timer';
import { useProStore } from '@/stores/useProStore';

export default function FocusScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    workMinutes: string;
    modeLabel: string;
    /** "1" when _layout re-opens a session that outlived the last app process. */
    resume?: string;
  }>();

  const workSeconds = Number(params.workMinutes) * 60;
  const breakMinutes = getTimerSettings(useProStore((s) => s.isPro)).breakMinutes;

  // Decided once, before the timer hook's mount effects run: either pick up
  // the orphaned session, or start a fresh one — never both.
  const [resuming] = useState(
    () => params.resume === '1' && getPersistedTimer() !== null,
  );

  useKeepAwake();

  // Work timer has hit zero — waiting for the user to tap through to the
  // recovery videos (rather than auto-navigating away from them).
  const [breakReady, setBreakReady] = useState(false);
  // Without notifications the only alert is this screen — say so.
  const [notificationsOff, setNotificationsOff] = useState(false);

  const handleWorkComplete = useCallback(async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setBreakReady(true);
  }, []);

  const timer = useBackgroundTimer({
    restorePersisted: resuming,
    onComplete: handleWorkComplete,
    notification: {
      title: 'Great job, buddy 💪',
      body: `Now give back to your body — your ${breakMinutes}-minute reset is ready.`,
      sound: true,
      data: { type: 'work-complete' },
    },
  });

  const handleStartBreak = () => {
    router.replace({ pathname: '/break-video', params: { source: 'auto' } });
  };

  useEffect(() => {
    const begin = async () => {
      if (!resuming) {
        if (params.workMinutes) {
          saveLastWorkMode({
            workMinutes: params.workMinutes,
            modeLabel: params.modeLabel ?? 'Focus',
          });
        }
        // Asks for notification permission on the first session.
        await timer.start(workSeconds, 'work');
      }
      const { status } = await Notifications.getPermissionsAsync();
      setNotificationsOff(status !== 'granted');
    };
    begin();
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

        <FontAwesome name="child" size={44} color="#00FF88" />

        <Text className="text-neon-green font-mono text-xs tracking-widest pr-1 uppercase mt-6 mb-2">
          // BREAK TIME
        </Text>
        <Text className="text-white text-2xl font-bold text-center mb-2">
          Deep work complete
        </Text>
        <Text className="text-muted text-sm text-center mb-12">
          Step away from the keyboard and grab your mat.{' '}
          {breakPlan(breakMinutes).moves} moves, about {breakMinutes} minutes,
          then back at it.
        </Text>

        <Pressable
          onPress={handleStartBreak}
          accessibilityRole="button"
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

      <Text className="font-mono text-neon-green text-xs tracking-widest pr-1 uppercase mb-2">
        {params.modeLabel ?? 'Focus'}
      </Text>

      <Text
        className={clsx(
          'text-xs uppercase tracking-wider pr-1 mb-4 font-mono',
          timer.phase === 'work' ? 'text-neon-green' : 'text-neon-red',
        )}
      >
        {timer.phase === 'work' ? '// DEEP WORK' : '// BREAK'}
      </Text>

      {/* SpaceMono needs ~1.48× its size in line height; Tailwind's text-8xl
          sets 1× and cuts the tops off the digits. */}
      <Text
        className="font-mono text-white tracking-tighter mb-4"
        style={{ fontSize: 96, lineHeight: 144 }}
        accessibilityLabel={`${Math.ceil(timer.remaining / 60)} minutes remaining`}
      >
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
          accessibilityRole="button"
          accessibilityLabel="End session"
          className="w-14 h-14 rounded-full border-2 border-surface-overlay items-center justify-center active:opacity-70"
        >
          <FontAwesome name="times" size={18} color="#8B93A7" />
        </Pressable>

        <Pressable
          onPress={handlePause}
          accessibilityRole="button"
          accessibilityLabel={timer.isRunning ? 'Pause' : 'Resume'}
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

      {notificationsOff && (
        <Pressable
          onPress={() => Linking.openSettings()}
          accessibilityRole="button"
          className="absolute bottom-16 left-8 right-8 flex-row items-center gap-3 bg-neon-amber/10 rounded-2xl px-4 py-3"
        >
          <FontAwesome name="bell-slash" size={14} color="#FFB800" />
          <Text className="flex-1 text-neon-amber text-xs">
            Notifications are off — keep this screen open, or tap to turn
            them on so the break can find you.
          </Text>
        </Pressable>
      )}
    </View>
  );
}
