import { useCallback, useEffect, useRef } from 'react';
import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from 'expo-av';
import * as Haptics from 'expo-haptics';

/**
 * Audio + haptic cues for the follow-along break. Someone lying on a mat
 * can't watch the countdown, so the break has to be heard:
 *  - `tick()` — soft click on each of the last 3 seconds of an exercise
 *  - `chime()` — two-tone chime + vibration when the next exercise starts
 *
 * Plays even with the ring/silent switch on (it's a timer the user started),
 * and ducks rather than stops any music that's playing.
 */
export function useBreakCues() {
  const chimeRef = useRef<Audio.Sound | null>(null);
  const tickRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          interruptionModeIOS: InterruptionModeIOS.DuckOthers,
          interruptionModeAndroid: InterruptionModeAndroid.DuckOthers,
          shouldDuckAndroid: true,
          staysActiveInBackground: false,
        });
        const [chime, tick] = await Promise.all([
          Audio.Sound.createAsync(require('../assets/sounds/chime.wav')),
          Audio.Sound.createAsync(require('../assets/sounds/tick.wav')),
        ]);
        if (cancelled) {
          chime.sound.unloadAsync();
          tick.sound.unloadAsync();
          return;
        }
        chimeRef.current = chime.sound;
        tickRef.current = tick.sound;
      } catch (err) {
        // Cues are a nicety — the break still works silently.
        console.warn('[cues] failed to load sounds', err);
      }
    })();
    return () => {
      cancelled = true;
      chimeRef.current?.unloadAsync();
      tickRef.current?.unloadAsync();
      chimeRef.current = null;
      tickRef.current = null;
    };
  }, []);

  const tick = useCallback(() => {
    tickRef.current?.replayAsync().catch(() => {});
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, []);

  const chime = useCallback(() => {
    chimeRef.current?.replayAsync().catch(() => {});
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, []);

  return { tick, chime };
}
