import { Link, Stack } from 'expo-router';
import { View, Text } from 'react-native';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: '404' }} />
      <View className="flex-1 bg-surface items-center justify-center p-5">
        <Text className="text-neon-red font-mono text-lg mb-4">
          // ROUTE NOT FOUND
        </Text>
        <Link href="/">
          <Text className="text-neon-green font-mono text-sm underline">
            Return to Dashboard
          </Text>
        </Link>
      </View>
    </>
  );
}
