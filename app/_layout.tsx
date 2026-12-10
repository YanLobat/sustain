import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack, useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useProStore } from '@/stores/useProStore';
import {
  TIMER_NOTIFICATION_CHANNEL,
  clearPersistedTimer,
  getPersistedTimer,
} from '@/hooks/useBackgroundTimer';
import { getLastWorkMode } from '@/hooks/useLastWorkMode';
import 'react-native-reanimated';
import '../global.css';
import { S } from '@/i18n';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  initialRouteName: 'index',
};

SplashScreen.preventAutoHideAsync();

/** A session that ended longer ago than this isn't worth resurfacing. */
const STALE_SESSION_SECONDS = 60 * 60;

Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    // In the foreground the Focus screen is on screen and already switches to
    // its own "break time" state — only let the sound through, no banner.
    const data = notification.request.content.data as { type?: string } | undefined;
    const handledInApp = data?.type === 'work-complete';
    return {
      shouldShowBanner: !handledInApp,
      shouldShowList: !handledInApp,
      shouldPlaySound: true,
      shouldSetBadge: false,
    };
  },
});

if (Platform.OS === 'android') {
  Notifications.setNotificationChannelAsync(TIMER_NOTIFICATION_CHANNEL, {
    name: S.focus.channelName,
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'default',
  });
}

/**
 * Force dark theme everywhere — this app is always "dark mode".
 * We customise the DarkTheme's background to match our surface color.
 */
const AppTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#0A0A0F',
    card: '#12121A',
    border: '#1A1A25',
    primary: '#00FF88',
    text: '#FFFFFF',
  },
};

function isWorkComplete(response: Notifications.NotificationResponse): boolean {
  const data = response.notification.request.content.data;
  return (
    !!data &&
    typeof data === 'object' &&
    (data as { type?: string }).type === 'work-complete'
  );
}

export default function RootLayout() {
  const router = useRouter();
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  useEffect(() => {
    useProStore.getState().initRevenueCat();
    // Pick up a purchase, restore or refund that landed while the app was in
    // the background — no relaunch needed.
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') useProStore.getState().refreshEntitlement();
    });
    return () => sub.remove();
  }, []);

  // Tapping the "work session complete" push should drop the user straight
  // into the recovery videos — whether the app was backgrounded or fully
  // killed when the notification fired. Otherwise, a session that outlived
  // the previous app process is picked back up on launch.
  const handledNotificationIdRef = useRef<string | null>(null);
  useEffect(() => {
    // The navigator only mounts once fonts are loaded (see below) — wait for
    // it, since navigating before it exists throws.
    if (!loaded) return;
    let active = true;

    const goToBreak = (response: Notifications.NotificationResponse) => {
      const id = response.notification.request.identifier;
      if (!isWorkComplete(response) || handledNotificationIdRef.current === id) {
        return false;
      }
      handledNotificationIdRef.current = id;
      Notifications.clearLastNotificationResponse();
      // The session this alert announced is over — don't let its persisted
      // countdown resurface on a later launch.
      clearPersistedTimer();
      // Unwind first so a still-mounted Focus screen (and its keep-awake)
      // doesn't linger underneath the break.
      if (router.canDismiss()) router.dismissAll();
      router.push({ pathname: '/break-video', params: { source: 'auto' } });
      return true;
    };

    const resumeOrphanedSession = () => {
      const saved = getPersistedTimer();
      if (!saved) return;
      if (saved.endedSecondsAgo > STALE_SESSION_SECONDS) {
        clearPersistedTimer();
        return;
      }
      router.push({
        pathname: '/focus',
        params: { ...(getLastWorkMode() ?? {}), resume: '1' },
      });
    };

    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (!active) return;
      if (response && goToBreak(response)) return;
      resumeOrphanedSession();
    });

    const sub = Notifications.addNotificationResponseReceivedListener(goToBreak);
    return () => {
      active = false;
      sub.remove();
    };
  }, [router, loaded]);

  // Render nothing (the splash screen stays up) until SpaceMono is loaded:
  // iOS sizes text with whatever font it has at first layout and doesn't
  // re-measure when the custom font arrives, which clipped the ends of the
  // wider monospace labels ("// SUSTAI", "45 mi").
  if (!loaded) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider value={AppTheme}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#0A0A0F' },
            animation: 'fade',
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen
            name="focus"
            options={{ gestureEnabled: false, animation: 'fade' }}
          />
          <Stack.Screen
            name="break-video"
            options={{ gestureEnabled: false, animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="break-complete"
            options={{ gestureEnabled: false, animation: 'fade' }}
          />
        </Stack>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
