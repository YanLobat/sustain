import React, { useCallback, useState } from 'react';
import { View, Text, Pressable, ScrollView, StatusBar, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { clsx } from 'clsx';
import { ZONE_LABELS, ZONE_SUBTITLES } from '@/constants/exercises';
import {
  FREE_BREAK_MINUTES,
  getCustomTimer,
  getTimerSettings,
  saveCustomTimer,
  type TimerSettings,
} from '@/constants/timer';
import { useProStore } from '@/stores/useProStore';
import { PRIVACY_POLICY_URL, SUPPORT_EMAIL } from '@/constants/links';
import { PaywallModal } from '@/components/PaywallModal';
import { ActivityGrid } from '@/components/ActivityGrid';
import { TimerSetup } from '@/components/TimerSetup';
import { Onboarding } from '@/components/Onboarding';
import { takeIntroPaywall, useOnboarding } from '@/hooks/useOnboarding';
import { getCompletionCount, getStreakDates, getTodayCount } from '@/hooks/useStreak';
import type { ExerciseZone } from '@/types';

const ZONE_ORDER: ExerciseZone[] = ['neck', 'hips', 'core'];

function loadStats() {
  return {
    todayCount: getTodayCount(),
    completionCount: getCompletionCount(),
    activeDays: getStreakDates(),
  };
}
const ZONE_ICONS: Record<ExerciseZone, React.ComponentProps<typeof FontAwesome>['name']> = {
  neck: 'user',
  hips: 'arrows-h',
  core: 'dot-circle-o',
};

export default function DashboardScreen() {
  const router = useRouter();
  const isPro = useProStore((s) => s.isPro);
  const [paywallVisible, setPaywallVisible] = useState(false);
  const [paywallContext, setPaywallContext] = useState<'default' | 'intro'>('default');
  const openPaywall = (context: 'default' | 'intro' = 'default') => {
    setPaywallContext(context);
    setPaywallVisible(true);
  };
  const onboarding = useOnboarding();

  // Pro edits a saved custom timer; free always gets the standard session.
  const [customTimer, setCustomTimer] = useState(getCustomTimer);
  const settings = isPro ? customTimer : getTimerSettings(false);
  const handleTimerChange = (next: TimerSettings) => {
    setCustomTimer(next);
    saveCustomTimer(next);
  };

  // The dashboard stays mounted under the stack, so re-read the local log
  // every time it comes back into view.
  const [stats, setStats] = useState(loadStats);
  useFocusEffect(
    useCallback(() => {
      setStats(loadStats());
      // After onboarding — and after the first reset, if they took one —
      // offer Pro once, framed around what stays free.
      if (takeIntroPaywall() && !useProStore.getState().isPro) {
        setPaywallContext('intro');
        setPaywallVisible(true);
      }
    }, []),
  );

  const handleStartWork = () => {
    router.push({
      pathname: '/focus',
      params: {
        workMinutes: String(settings.workMinutes),
        modeLabel: `${settings.workMinutes}-min focus`,
      },
    });
  };

  const handleTryNow = () => {
    router.push({ pathname: '/break-video', params: { source: 'quick' } });
  };

  const handleZonePress = (zone: ExerciseZone) => {
    if (!isPro) {
      openPaywall();
      return;
    }
    router.push({
      pathname: '/break-video',
      params: { source: 'zone', zone },
    });
  };

  if (!onboarding.done) {
    return (
      <Onboarding
        onDone={(tryNow) => {
          onboarding.finish();
          if (tryNow) {
            handleTryNow();
          } else if (takeIntroPaywall() && !isPro) {
            openPaywall('intro');
          }
        }}
      />
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-surface" edges={['top']}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pt-4 pb-24"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="mb-8">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <Text className="font-mono text-neon-green text-xs tracking-widest pr-1 uppercase">
                // SUSTAIN
              </Text>
              {isPro && (
                <View className="bg-neon-green/20 rounded-full px-2 py-0.5">
                  <Text className="text-neon-green text-[10px] font-bold uppercase tracking-wider">
                    Pro
                  </Text>
                </View>
              )}
            </View>
            <View className="flex-row items-center gap-1.5 bg-surface-overlay rounded-full px-3 py-1">
              <FontAwesome name="check-circle" size={10} color="#00FF88" />
              <Text className="text-white text-xs font-mono">
                {stats.todayCount} today
              </Text>
            </View>
          </View>
        </View>

        {/* First run — show the payoff before asking for a full session */}
        {stats.completionCount === 0 && (
          <Pressable
            onPress={handleTryNow}
            accessibilityRole="button"
            className="flex-row items-center rounded-2xl p-4 mb-8 border border-neon-green/40 bg-neon-green/10 active:opacity-80"
          >
            <View className="flex-1">
              <Text className="text-white font-bold text-base">
                New here? Try a {FREE_BREAK_MINUTES}-minute reset now
              </Text>
              <Text className="text-muted text-xs mt-1">
                Three follow-along moves on the floor — this is what every break looks like.
              </Text>
            </View>
            <FontAwesome name="play-circle" size={28} color="#00FF88" />
          </Pressable>
        )}

        <TimerSetup
          isPro={isPro}
          settings={settings}
          onChange={handleTimerChange}
          onLockedPress={() => openPaywall()}
        />

        {/* Start Button */}
        <Pressable
          onPress={handleStartWork}
          accessibilityRole="button"
          className="bg-neon-green rounded-2xl py-5 items-center mb-10 active:opacity-80"
        >
          <View className="flex-row items-center gap-3">
            <FontAwesome name="play" size={16} color="#0A0A0F" />
            <Text className="text-surface font-bold text-lg">
              Start Focus
            </Text>
          </View>
          <Text className="text-surface/60 text-xs mt-1 font-mono">
            {settings.workMinutes} min deep work → {settings.breakMinutes}-min reset
          </Text>
        </Pressable>

        {/* Quick Targeted Relief */}
        <View className="mb-4">
          <View className="flex-row items-center justify-between mb-1">
            <Text className="text-muted text-xs uppercase tracking-wider pr-1 font-mono">
              Quick Targeted Relief
            </Text>
            {!isPro && (
              <View className="bg-neon-amber/20 rounded-full px-2 py-0.5">
                <Text className="text-neon-amber text-[10px] font-bold uppercase tracking-wider">
                  Pro
                </Text>
              </View>
            )}
          </View>
          <Text className="text-muted/70 text-xs mb-4">
            Stiff right now? Skip the timer — jump straight to a zone.
          </Text>
        </View>

        <View className="gap-3 mb-10">
          {ZONE_ORDER.map((zone) => (
            <Pressable
              key={zone}
              onPress={() => handleZonePress(zone)}
              accessibilityRole="button"
              accessibilityLabel={`${ZONE_LABELS[zone]}${isPro ? '' : ' (Pro)'}`}
              className={clsx(
                'flex-row items-center rounded-2xl p-4',
                isPro ? 'bg-surface-overlay' : 'bg-surface-overlay/50',
                'active:opacity-70',
              )}
            >
              <View
                className={clsx(
                  'w-12 h-12 rounded-xl items-center justify-center mr-4',
                  isPro ? 'bg-neon-green/10' : 'bg-surface-raised',
                )}
              >
                <FontAwesome
                  name={ZONE_ICONS[zone]}
                  size={20}
                  color={isPro ? '#00FF88' : '#6B7280'}
                />
              </View>
              <View className="flex-1">
                <Text
                  className={clsx(
                    'font-bold text-base',
                    isPro ? 'text-white' : 'text-muted',
                  )}
                >
                  {ZONE_LABELS[zone]}
                </Text>
                <Text className="text-muted text-xs mt-0.5">
                  {ZONE_SUBTITLES[zone]}
                </Text>
              </View>
              {!isPro ? (
                <View className="bg-neon-amber/20 rounded-full px-3 py-1">
                  <Text className="text-neon-amber text-[10px] font-bold uppercase tracking-wider">
                    PRO
                  </Text>
                </View>
              ) : (
                <FontAwesome name="chevron-right" size={14} color="#6B7280" />
              )}
            </Pressable>
          ))}
        </View>

        {/* Streak / Activity — Pro feature */}
        <ActivityGrid
          activeDays={stats.activeDays}
          locked={!isPro}
          onLockedPress={() => openPaywall()}
        />

        {/* Plan */}
        <Pressable
          onPress={isPro ? undefined : () => openPaywall()}
          disabled={isPro}
          accessibilityRole={isPro ? 'text' : 'button'}
          className="flex-row items-center rounded-2xl p-4 mb-6 bg-surface-overlay active:opacity-80"
        >
          <FontAwesome
            name={isPro ? 'check-circle' : 'unlock-alt'}
            size={18}
            color={isPro ? '#00FF88' : '#FFB800'}
          />
          <View className="flex-1 ml-3">
            <Text className="text-white font-bold text-sm">
              {isPro ? 'Sustain Pro · Lifetime' : 'Free plan'}
            </Text>
            <Text className="text-muted text-xs mt-0.5">
              {isPro
                ? 'Every exercise and zone is unlocked. Thank you!'
                : 'Unlock all 18 exercises, zone breaks and streaks — or restore a purchase.'}
            </Text>
          </View>
          {!isPro && <FontAwesome name="chevron-right" size={14} color="#8B93A7" />}
        </Pressable>

        <View className="flex-row justify-center gap-6 mb-4">
          <Pressable onPress={() => Linking.openURL(PRIVACY_POLICY_URL)} accessibilityRole="link">
            <Text className="text-muted text-xs underline">Privacy Policy</Text>
          </Pressable>
          <Pressable
            onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=Sustain`)}
            accessibilityRole="link"
          >
            <Text className="text-muted text-xs underline">Contact</Text>
          </Pressable>
        </View>

        <Text className="text-muted/70 text-[11px] leading-4 text-center">
          Sustain is not medical advice. If a movement causes pain, stop and
          check with a physiotherapist or doctor.
        </Text>

        {/* Dev Toggle (only in __DEV__) */}
        {__DEV__ && <DevProToggle />}

        {/* Notification diagnostics — dev builds only */}
        {__DEV__ && <NotificationDiagnostics />}
      </ScrollView>

      <PaywallModal
        visible={paywallVisible}
        context={paywallContext}
        onClose={() => setPaywallVisible(false)}
      />
    </SafeAreaView>
  );
}

function NotificationDiagnostics() {
  const checkPermissions = async () => {
    const settings = await Notifications.getPermissionsAsync();
    Alert.alert('Notification Permissions', JSON.stringify(settings, null, 2));
  };

  const sendTestNotification = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Not granted', `Permission status: ${status}`);
      return;
    }
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Test Notification 🧪',
        body: 'If you see this, local scheduled notifications work.',
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 10,
        repeats: false,
      },
    });
    Alert.alert('Scheduled', `Fires in 10s. Background the app now.\nid: ${id}`);
  };

  return (
    <View className="mt-6 gap-2">
      <Text className="text-muted text-[10px] font-mono uppercase tracking-wider">
        [DEV] Notification Diagnostics
      </Text>
      <Pressable
        onPress={checkPermissions}
        className="border border-dashed border-muted rounded-xl py-3 items-center"
      >
        <Text className="text-muted text-xs font-mono">Check Permission Status</Text>
      </Pressable>
      <Pressable
        onPress={sendTestNotification}
        className="border border-dashed border-neon-green rounded-xl py-3 items-center"
      >
        <Text className="text-neon-green text-xs font-mono">Send Test Notification (10s)</Text>
      </Pressable>
    </View>
  );
}

function DevProToggle() {
  const isPro = useProStore((s) => s.isPro);
  const devSet = useProStore((s) => s._devSetPro);

  return (
    <Pressable
      onPress={() => devSet(!isPro)}
      className="mt-6 border border-dashed border-muted rounded-xl py-3 items-center"
    >
      <Text className="text-muted text-xs font-mono">
        [DEV] Toggle Pro: {isPro ? 'ON' : 'OFF'}
      </Text>
    </Pressable>
  );
}
