import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useKeepAwake } from 'expo-keep-awake';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { EXERCISE_SECONDS, pickBreakVideos, ZONE_LABELS } from '@/constants/exercises';
import { useProStore } from '@/stores/useProStore';
import type { BreakSource, ExerciseZone } from '@/types';

const SEEK_SECONDS = 10;
const SEEK_FLASH_MS = 500;

function parseSource(raw: string | undefined): BreakSource {
  return raw === 'zone' || raw === 'quick' ? raw : 'auto';
}

export default function BreakVideoScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  useKeepAwake();

  const params = useLocalSearchParams<{ source?: string; zone?: string }>();
  const source = parseSource(params.source);
  const zone = params.zone as ExerciseZone | undefined;

  // Deal the 3 exercises for this break once, on mount.
  const [exercises] = useState(() =>
    pickBreakVideos(source, zone, useProStore.getState().isPro),
  );
  const zoneLabel = source === 'zone' && zone ? ZONE_LABELS[zone] : null;
  const videos = exercises;
  const [index, setIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(EXERCISE_SECONDS);
  const isLast = index === videos.length - 1;

  const finishedRef = useRef(false);
  const advance = useCallback(() => {
    if (index + 1 < videos.length) {
      setIndex(index + 1);
      setSecondsLeft(EXERCISE_SECONDS);
      return;
    }
    // The countdown and a "Finish" tap can land together — leave only once.
    if (finishedRef.current) return;
    finishedRef.current = true;
    router.replace({ pathname: '/break-complete', params: { source } });
  }, [index, videos.length, router, source]);

  // The clip is a demo to follow along with, so it loops until the
  // exercise's countdown runs out instead of advancing when it ends.
  const exercise = exercises[index];
  const player = useVideoPlayer(exercise.source, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [seekFlash, setSeekFlash] = useState<'back' | 'forward' | null>(null);
  const seekFlashTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setIsPlaying(player.playing);
    const playingChangeSub = player.addListener('playingChange', ({ isPlaying: playing }) => {
      setIsPlaying(playing);
    });
    return () => playingChangeSub.remove();
  }, [player]);

  // Pausing the video pauses the exercise countdown too.
  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [isPlaying]);

  useEffect(() => {
    if (secondsLeft === 0) advance();
  }, [secondsLeft, advance]);

  useEffect(() => {
    return () => {
      if (seekFlashTimeout.current) clearTimeout(seekFlashTimeout.current);
    };
  }, []);

  const flashSeek = (direction: 'back' | 'forward') => {
    setSeekFlash(direction);
    if (seekFlashTimeout.current) clearTimeout(seekFlashTimeout.current);
    seekFlashTimeout.current = setTimeout(() => setSeekFlash(null), SEEK_FLASH_MS);
  };

  const handleTogglePlay = () => {
    if (player.playing) player.pause();
    else player.play();
  };

  const handleSeekBack = () => {
    player.seekBy(-SEEK_SECONDS);
    flashSeek('back');
  };

  const handleSeekForward = () => {
    player.seekBy(SEEK_SECONDS);
    flashSeek('forward');
  };

  const handleExit = () => {
    router.dismissTo('/');
  };

  const countdown = `0:${String(secondsLeft).padStart(2, '0')}`;

  return (
    <View className="flex-1 bg-surface">
      <StatusBar barStyle="light-content" />

      <VideoView
        style={{ flex: 1 }}
        player={player}
        contentFit="cover"
        nativeControls={false}
      />

      {/* Tap zones — left third: -10s, center third: play/pause, right third: +10s */}
      <View className="absolute inset-0 flex-row">
        <Pressable
          className="flex-1 items-start justify-center"
          onPress={handleSeekBack}
          accessibilityRole="button"
          accessibilityLabel={`Rewind ${SEEK_SECONDS} seconds`}
        >
          {seekFlash === 'back' && (
            <View className="ml-6 items-center bg-black/50 rounded-full w-16 h-16 justify-center">
              <FontAwesome name="backward" size={18} color="#FFFFFF" />
              <Text className="text-white text-[10px] font-mono mt-1">-{SEEK_SECONDS}s</Text>
            </View>
          )}
        </Pressable>

        <Pressable
          className="flex-1 items-center justify-center"
          onPress={handleTogglePlay}
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? 'Pause exercise' : 'Resume exercise'}
        >
          {!isPlaying && (
            <View className="w-16 h-16 rounded-full bg-black/50 items-center justify-center">
              <FontAwesome name="play" size={22} color="#FFFFFF" style={{ marginLeft: 3 }} />
            </View>
          )}
        </Pressable>

        <Pressable
          className="flex-1 items-end justify-center"
          onPress={handleSeekForward}
          accessibilityRole="button"
          accessibilityLabel={`Skip ahead ${SEEK_SECONDS} seconds`}
        >
          {seekFlash === 'forward' && (
            <View className="mr-6 items-center bg-black/50 rounded-full w-16 h-16 justify-center">
              <FontAwesome name="forward" size={18} color="#FFFFFF" />
              <Text className="text-white text-[10px] font-mono mt-1">+{SEEK_SECONDS}s</Text>
            </View>
          )}
        </Pressable>
      </View>

      {zoneLabel && (
        <View className="absolute left-5" style={{ top: insets.top + 8 }}>
          <Text className="text-white/80 text-[11px] font-mono uppercase tracking-widest bg-black/40 rounded-full px-3 py-1.5">
            {zoneLabel}
          </Text>
        </View>
      )}

      {/* Progress: filled for finished exercises, draining for the current one */}
      <View
        className="absolute left-0 right-0 flex-row items-center justify-center gap-2"
        style={{ top: insets.top + 42 }}
      >
        {videos.map((_, i) => (
          <View key={i} className="h-1 w-10 rounded-full bg-white/20 overflow-hidden">
            <View
              className="h-full bg-neon-green"
              style={{
                width:
                  i < index
                    ? '100%'
                    : i === index
                      ? `${(1 - secondsLeft / EXERCISE_SECONDS) * 100}%`
                      : '0%',
              }}
            />
          </View>
        ))}
      </View>

      {/* Close button */}
      <Pressable
        onPress={handleExit}
        accessibilityRole="button"
        accessibilityLabel="End break"
        className="absolute right-5 w-10 h-10 rounded-full bg-black/40 items-center justify-center"
        style={{ top: insets.top + 8 }}
      >
        <FontAwesome name="times" size={16} color="#FFFFFF" />
      </Pressable>

      {/* Bottom controls */}
      <View
        className="absolute left-5 right-5"
        style={{ bottom: insets.bottom + 24 }}
      >
        <View className="bg-black/55 rounded-2xl px-4 py-3 mb-3">
          <View className="flex-row items-baseline justify-between">
            <Text className="text-white/70 text-[11px] font-mono uppercase tracking-widest">
              {index + 1} / {videos.length}
            </Text>
            <Text className="text-white text-3xl font-mono">{countdown}</Text>
          </View>
          <Text className="text-white text-xl font-bold mt-1">{exercise.name}</Text>
          <Text className="text-white/80 text-sm leading-5 mt-1">{exercise.cue}</Text>
        </View>
        <Pressable
          onPress={advance}
          accessibilityRole="button"
          className="bg-neon-green rounded-2xl py-4 items-center active:opacity-80"
        >
          <View className="flex-row items-center gap-3">
            <Text className="text-surface font-bold text-base">
              {isLast ? 'Finish' : 'Next Exercise'}
            </Text>
            <FontAwesome
              name={isLast ? 'check' : 'arrow-right'}
              size={16}
              color="#0A0A0F"
            />
          </View>
        </Pressable>
      </View>
    </View>
  );
}
