import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, StatusBar, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { clsx } from 'clsx';
import { WORK_MODES } from '@/constants/workModes';
import { ZONE_LABELS, ZONE_SUBTITLES } from '@/constants/exercises';
import { useProStore } from '@/stores/useProStore';
import { PaywallModal } from '@/components/PaywallModal';
import { ActivityGrid } from '@/components/ActivityGrid';
import { getTodayCount } from '@/hooks/useStreak';
import type { ExerciseZone } from '@/types';

const ZONE_ORDER: ExerciseZone[] = ['neck', 'hips', 'core'];
const ZONE_ICONS: Record<ExerciseZone, React.ComponentProps<typeof FontAwesome>['name']> = {
  neck: 'user',
  hips: 'arrows-h',
  core: 'dot-circle-o',
};

export default function DashboardScreen() {
  const router = useRouter();
  const isPro = useProStore((s) => s.isPro);
  const [selectedModeId, setSelectedModeId] = useState(WORK_MODES[0].id);
  const [paywallVisible, setPaywallVisible] = useState(false);

  const selectedMode = WORK_MODES.find((m) => m.id === selectedModeId)!;
  const [todayCount] = useState(() => getTodayCount());

  const handleStartWork = () => {
    router.push({
      pathname: '/focus',
      params: {
        workMinutes: String(selectedMode.workMinutes),
        breakMinutes: String(selectedMode.breakMinutes),
        modeLabel: selectedMode.label,
      },
    });
  };

  const handleZonePress = (zone: ExerciseZone) => {
    if (!isPro) {
      setPaywallVisible(true);
      return;
    }
    router.push({
      pathname: '/break-video',
      params: { source: 'zone', zone },
    });
  };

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
          <View className="flex-row items-center justify-between mb-1">
            <Text className="font-mono text-neon-green text-xs tracking-widest uppercase">
              // SUSTAIN
            </Text>
            <View className="flex-row items-center gap-1.5 bg-surface-overlay rounded-full px-3 py-1">
              <FontAwesome name="check-circle" size={10} color="#00FF88" />
              <Text className="text-white text-xs font-mono">
                {todayCount} today
              </Text>
            </View>
          </View>
          <Text className="text-white text-2xl font-bold">
            System Status: Ready
          </Text>
        </View>

        {/* Work Mode Selector */}
        <View className="mb-6">
          <Text className="text-muted text-xs uppercase tracking-wider mb-3 font-mono">
            Select Work Mode
          </Text>
          <View className="flex-row gap-2">
            {WORK_MODES.map((mode) => {
              const isActive = mode.id === selectedModeId;
              return (
                <Pressable
                  key={mode.id}
                  onPress={() => setSelectedModeId(mode.id)}
                  className={clsx(
                    'flex-1 rounded-xl py-3 px-2 items-center border-2',
                    isActive
                      ? 'border-neon-green bg-neon-green/10'
                      : 'border-surface-overlay bg-surface-raised',
                  )}
                >
                  <Text
                    className={clsx(
                      'font-bold text-xs',
                      isActive ? 'text-neon-green' : 'text-white',
                    )}
                  >
                    {mode.label}
                  </Text>
                  <Text className="text-muted text-[10px] mt-1 font-mono">
                    {mode.workMinutes}m / {mode.breakMinutes}m
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Start Button */}
        <Pressable
          onPress={handleStartWork}
          className="bg-neon-green rounded-2xl py-5 items-center mb-10 active:opacity-80"
        >
          <View className="flex-row items-center gap-3">
            <FontAwesome name="play" size={16} color="#0A0A0F" />
            <Text className="text-surface font-bold text-lg">
              Start Break
            </Text>
          </View>
          <Text className="text-surface/60 text-xs mt-1 font-mono">
            {selectedMode.workMinutes} min deep work → {selectedMode.breakMinutes} min recovery
          </Text>
        </Pressable>

        {/* Quick Targeted Relief */}
        <View className="mb-4">
          <View className="flex-row items-center justify-between mb-1">
            <Text className="text-muted text-xs uppercase tracking-wider font-mono">
              Quick Targeted Relief
            </Text>
            {!isPro && (
              <View className="bg-neon-amber/15 rounded-full px-2 py-0.5">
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
                <View className="bg-neon-amber/15 rounded-full px-3 py-1">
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
        <ActivityGrid locked={!isPro} onLockedPress={() => setPaywallVisible(true)} />

        {/* Dev Toggle (only in __DEV__) */}
        {__DEV__ && <DevProToggle />}

        {/* Notification diagnostics — dev builds only */}
        {__DEV__ && <NotificationDiagnostics />}
      </ScrollView>

      <PaywallModal
        visible={paywallVisible}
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
