import React, { useState } from 'react';
import { View, Text, Pressable, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useVideoPlayer, VideoView } from 'expo-video';
import * as Notifications from 'expo-notifications';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { clsx } from 'clsx';
import { EXERCISES } from '@/constants/exercises';
import { FREE_BREAK_MINUTES, FREE_WORK_MINUTES, breakPlan } from '@/constants/timer';

interface OnboardingProps {
  /** `tryNow` — the user picked "start my first reset" on the last step. */
  onDone: (tryNow: boolean) => void;
}

const PREVIEW = EXERCISES.find((e) => e.id === 'IMG_5662') ?? EXERCISES[0];
/** Clips are portrait 720×1280 with the person around 2/3 of the way down. */
const CLIP_ASPECT = 1280 / 720;
const CLIP_FOCUS_Y = 0.66;
const MOVES = breakPlan(FREE_BREAK_MINUTES).moves;

const STEPS = [
  {
    title: 'Let your body play again',
    body: `Focus for ${FREE_WORK_MINUTES} minutes. Move for ${FREE_BREAK_MINUTES}. Repeat. Small breaks that undo hours in a chair.`,
    cta: 'Continue',
  },
  {
    title: 'Real mobility, on the floor',
    body: `${MOVES} follow-along moves per break. Grab a mat and a bit of space — a chime tells you when to switch.`,
    cta: 'Continue',
  },
  {
    title: "We'll tell you when it's time",
    body: 'When your focus session ends, a notification takes you straight to your break. That is all we use notifications for.',
    cta: 'Continue',
  },
  {
    title: 'Feel it first',
    body: `No timer needed. Take a ${FREE_BREAK_MINUTES}-minute reset now and see what every break is like.`,
    cta: 'Start my first reset',
  },
] as const;

const NOTIFICATIONS_STEP = 2;

function CycleVisual() {
  return (
    <View className="flex-row items-center justify-center gap-5">
      <View className="w-28 h-28 rounded-full border-2 border-surface-overlay items-center justify-center">
        <Text className="text-white text-4xl font-bold">{FREE_WORK_MINUTES}</Text>
        <Text className="text-muted text-xs">min focus</Text>
      </View>
      <FontAwesome name="long-arrow-right" size={22} color="#8B93A7" />
      <View className="w-28 h-28 rounded-full border-2 border-neon-green bg-neon-green/10 items-center justify-center">
        <Text className="text-neon-green text-4xl font-bold">{FREE_BREAK_MINUTES}</Text>
        <Text className="text-neon-green text-xs">min move</Text>
      </View>
    </View>
  );
}

function PreviewVideo() {
  const player = useVideoPlayer(PREVIEW.source, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });
  // A plain "cover" crop would frame the wall and ceiling. Fill the width and
  // slide the clip so the person sits in the middle of whatever height is left.
  const [card, setCard] = useState({ width: 0, height: 0 });
  const clipHeight = Math.max(card.width * CLIP_ASPECT, card.height);
  const top = Math.min(
    0,
    Math.max(card.height - clipHeight, card.height / 2 - clipHeight * CLIP_FOCUS_Y),
  );
  return (
    <View
      className="flex-1 w-full rounded-3xl overflow-hidden bg-surface-raised"
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        setCard({ width, height });
      }}
    >
      {card.width > 0 && (
        <VideoView
          style={{ position: 'absolute', left: 0, top, width: card.width, height: clipHeight }}
          player={player}
          contentFit="cover"
          nativeControls={false}
        />
      )}
    </View>
  );
}

function IconVisual({ name }: { name: React.ComponentProps<typeof FontAwesome>['name'] }) {
  return (
    <View className="w-32 h-32 rounded-full bg-neon-green/10 items-center justify-center">
      <FontAwesome name={name} size={52} color="#00FF88" />
    </View>
  );
}

/** First-launch intro: what it is, what a break looks like, notifications, try it. */
export function Onboarding({ onDone }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const { title, body, cta } = STEPS[step];
  const isLast = step === STEPS.length - 1;
  const isNotifications = step === NOTIFICATIONS_STEP;

  const handleContinue = async () => {
    if (isLast) {
      onDone(true);
      return;
    }
    if (isNotifications) {
      // Whatever the answer, move on — the focus screen flags it if it's off.
      setBusy(true);
      try {
        await Notifications.requestPermissionsAsync();
      } catch (err) {
        console.warn('[onboarding] permission request failed', err);
      } finally {
        setBusy(false);
      }
    }
    setStep(step + 1);
  };

  return (
    <SafeAreaView className="flex-1 bg-surface">
      <StatusBar barStyle="light-content" />
      <View className="flex-1 px-6">

        <View className="h-12 flex-row items-center justify-between">
          <View className="flex-row gap-2">
            {STEPS.map((s, i) => (
              <View
                key={s.title}
                className={clsx(
                  'h-1.5 w-8 rounded-full',
                  i <= step ? 'bg-neon-green' : 'bg-surface-overlay',
                )}
              />
            ))}
          </View>
          {/* App Review: once we've explained a permission, the only way
              forward is the system prompt itself — so no Skip on that step. */}
          {!isLast && !isNotifications && (
            <Pressable onPress={() => onDone(false)} hitSlop={12} accessibilityRole="button">
              <Text className="text-muted text-sm">Skip</Text>
            </Pressable>
          )}
        </View>

        <View className="flex-1 items-center justify-center py-6">
          {step === 0 && <CycleVisual />}
          {step === 1 && <PreviewVideo />}
          {step === 2 && <IconVisual name="bell" />}
          {step === 3 && <IconVisual name="child" />}
        </View>

        {/* Fixed height so the title doesn't jump between steps. */}
        <View style={{ minHeight: 160 }}>
          <Text className="text-white text-2xl font-bold mb-3">{title}</Text>
          <Text className="text-muted text-base leading-6">{body}</Text>
          {step === 1 && (
            <Text className="text-muted text-xs leading-4 mt-3">
              Sustain is not medical advice. If a movement causes pain, stop and
              check with a physiotherapist or doctor.
            </Text>
          )}
        </View>

        <Pressable
          onPress={handleContinue}
          disabled={busy}
          accessibilityRole="button"
          className="bg-neon-green rounded-2xl py-5 items-center mt-4 mb-3 active:opacity-80"
        >
          <Text className="text-surface font-bold text-lg">{cta}</Text>
        </Pressable>
        <View className="h-10 items-center justify-center">
          {isLast && (
            <Pressable onPress={() => onDone(false)} hitSlop={12} accessibilityRole="button">
              <Text className="text-muted text-sm underline">Go to the dashboard</Text>
            </Pressable>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}
