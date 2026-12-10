import React, { useEffect, useMemo } from 'react';
import { View, Text, Pressable, StatusBar } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { pickEncouragement } from '@/constants/exercises';
import { useStreak } from '@/hooks/useStreak';
import { getLastWorkMode } from '@/hooks/useLastWorkMode';
import { useReviewPrompt } from '@/hooks/useReviewPrompt';
import { S } from '@/i18n';

const T = S.breakComplete;

export default function BreakCompleteScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ source?: string; followed?: string }>();
  const message = useMemo(() => pickEncouragement(), []);
  const { recordCompletion } = useStreak();
  useReviewPrompt(params.followed === '1');

  // Only offer "back to work" when this break came from an actual work
  // timer — a manual Quick Relief break has no session to resume.
  const lastWorkMode = params.source === 'auto' ? getLastWorkMode() : null;

  useEffect(() => {
    recordCompletion();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleBackToWork = () => {
    if (!lastWorkMode) return;
    router.replace({
      pathname: '/focus',
      params: lastWorkMode,
    });
  };

  const handleDashboard = () => {
    // Pop back to the existing dashboard rather than stacking a new one.
    router.dismissTo('/');
  };

  return (
    <View className="flex-1 bg-surface items-center justify-center px-8">
      <StatusBar barStyle="light-content" />

      <View className="w-20 h-20 rounded-full bg-neon-green/10 items-center justify-center mb-6">
        <FontAwesome name="check" size={32} color="#00FF88" />
      </View>

      <Text className="font-mono text-neon-green text-xs tracking-widest pr-1 uppercase mb-3">
        {T.label}
      </Text>

      <Text className="text-white text-2xl font-bold text-center mb-3">
        {T.title}
      </Text>

      <Text className="text-muted text-base text-center mb-12 leading-6">
        {message}
      </Text>

      {lastWorkMode ? (
        <>
          <Pressable
            onPress={handleBackToWork}
            className="bg-neon-green rounded-2xl py-5 px-10 items-center active:opacity-80 mb-4 w-full"
          >
            <View className="flex-row items-center gap-3">
              <FontAwesome name="bolt" size={16} color="#0A0A0F" />
              <Text className="text-surface font-bold text-lg">
                {T.backToWork(Number(lastWorkMode.workMinutes))}
              </Text>
            </View>
          </Pressable>
          <Pressable onPress={handleDashboard}>
            <Text className="text-muted text-sm underline">
              {T.orDashboard}
            </Text>
          </Pressable>
        </>
      ) : (
        <Pressable
          onPress={handleDashboard}
          className="bg-neon-green rounded-2xl py-5 px-10 items-center active:opacity-80"
        >
          <View className="flex-row items-center gap-3">
            <FontAwesome name="arrow-left" size={16} color="#0A0A0F" />
            <Text className="text-surface font-bold text-lg">
              {T.backToDashboard}
            </Text>
          </View>
        </Pressable>
      )}
    </View>
  );
}
