import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useKeepAwake } from 'expo-keep-awake';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { clsx } from 'clsx';
import { pickBreakVideos, ZONE_LABELS } from '@/constants/exercises';
import type { BreakSource, ExerciseZone } from '@/types';

const SEEK_SECONDS = 10;
const SEEK_FLASH_MS = 500;

export default function BreakVideoScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  useKeepAwake();

  const params = useLocalSearchParams<{ source?: string; zone?: string }>();
  const source: BreakSource = params.source === 'zone' ? 'zone' : 'auto';
  const zone = params.zone as ExerciseZone | undefined;

  // Pick the 3 videos for this break once, on mount.
  const videos = useMemo(() => pickBreakVideos(source, zone), [source, zone]);
  const zoneLabel = zone ? ZONE_LABELS[zone] : null;
  const [index, setIndex] = useState(0);
  const isLast = index === videos.length - 1;

  const advance = useCallback(() => {
    setIndex((current) => {
      if (current + 1 >= videos.length) {
        router.replace({ pathname: '/break-complete', params: { source } });
        return current;
      }
      return current + 1;
    });
  }, [videos.length, router, source]);

  // Keep a stable ref so the native "playToEnd" listener (bound once per
  // player instance) always calls the latest version of `advance`.
  const advanceRef = useRef(advance);
  advanceRef.current = advance;

  const player = useVideoPlayer(videos[index], (p) => {
    p.loop = false;
    p.muted = true;
    p.play();
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [seekFlash, setSeekFlash] = useState<'back' | 'forward' | null>(null);
  const seekFlashTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setIsPlaying(player.playing);

    const playToEndSub = player.addListener('playToEnd', () => {
      advanceRef.current();
    });
    const playingChangeSub = player.addListener('playingChange', ({ isPlaying: playing }) => {
      setIsPlaying(playing);
    });

    return () => {
      playToEndSub.remove();
      playingChangeSub.remove();
    };
  }, [player]);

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
    router.replace('/');
  };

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
        <Pressable className="flex-1 items-start justify-center" onPress={handleSeekBack}>
          {seekFlash === 'back' && (
            <View className="ml-6 items-center bg-black/50 rounded-full w-16 h-16 justify-center">
              <FontAwesome name="backward" size={18} color="#FFFFFF" />
              <Text className="text-white text-[10px] font-mono mt-1">-{SEEK_SECONDS}s</Text>
            </View>
          )}
        </Pressable>

        <Pressable className="flex-1 items-center justify-center" onPress={handleTogglePlay}>
          {!isPlaying && (
            <View className="w-16 h-16 rounded-full bg-black/50 items-center justify-center">
              <FontAwesome name="play" size={22} color="#FFFFFF" style={{ marginLeft: 3 }} />
            </View>
          )}
        </Pressable>

        <Pressable className="flex-1 items-end justify-center" onPress={handleSeekForward}>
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

      {/* Progress dots */}
      <View
        className="absolute left-0 right-0 flex-row items-center justify-center gap-2"
        style={{ top: insets.top + 42 }}
      >
        {videos.map((_, i) => (
          <View
            key={i}
            className={clsx(
              'h-1 w-10 rounded-full',
              i <= index ? 'bg-neon-green' : 'bg-white/20',
            )}
          />
        ))}
      </View>

      {/* Close button */}
      <Pressable
        onPress={handleExit}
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
        <Text className="text-white/70 text-xs font-mono uppercase tracking-widest mb-3 text-center">
          Exercise {index + 1} / {videos.length}
        </Text>
        <Pressable
          onPress={advance}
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
