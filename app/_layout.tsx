import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack, useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useProStore } from '@/stores/useProStore';
import 'react-native-reanimated';
import '../global.css';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  initialRouteName: 'index',
};

SplashScreen.preventAutoHideAsync();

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
  }, []);

  // Tapping the "work session complete" push should drop the user straight
  // into the recovery videos — whether the app was backgrounded or fully
  // killed when the notification fired.
  const handledNotificationIdRef = useRef<string | null>(null);
  useEffect(() => {
    const goToBreak = (response: Notifications.NotificationResponse) => {
      const id = response.notification.request.identifier;
      const data = response.notification.request.content.data;
      const isWorkComplete =
        data &&
        typeof data === 'object' &&
        (data as { type?: string }).type === 'work-complete';

      if (isWorkComplete && handledNotificationIdRef.current !== id) {
        handledNotificationIdRef.current = id;
        router.push('/break-video');
      }
    };

    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response) goToBreak(response);
    });

    const sub = Notifications.addNotificationResponseReceivedListener(goToBreak);
    return () => sub.remove();
  }, [router]);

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
