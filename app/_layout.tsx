import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, I18nManager } from 'react-native';
import { useFonts, Tajawal_400Regular, Tajawal_700Bold } from '@expo-google-fonts/tajawal';
import { AppProvider } from '../src/context/AppContext';
import { COLORS } from '../src/utils/constants';
import { logger } from '../src/utils/logger';
import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { requestPermissions } from '../src/utils/notifications';

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Tajawal_400Regular, Tajawal_700Bold });

  useEffect(() => {
    requestPermissions().then((granted) => {
      if (!granted) logger.warn('Notification permissions not granted');
    });
  }, []);

  if (!fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: COLORS.background }} />;
  }

  return (
    <AppProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="counter/[id]" />
        <Stack.Screen name="add-dhikr" />
        <Stack.Screen name="add-reminder" />
      </Stack>
    </AppProvider>
  );
}
