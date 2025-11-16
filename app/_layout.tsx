// app/_layout.tsx
import { Stack, useRootNavigation } from 'expo-router';
import { useEffect } from 'react';
import { initDatabase } from '@/db/db';
import { PaperProvider, MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import { useColorScheme } from 'react-native';
import {lightTheme, darkTheme} from '@/utils/utils'

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? MD3DarkTheme : MD3LightTheme;
    const appTtheme = colorScheme === 'dark' ? darkTheme : lightTheme

  useEffect(() => {
    initDatabase();
  }, []);

  return (
    <PaperProvider theme={theme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="receipt/[id]"
          options={{ title: 'Receipt', headerShadowVisible: false, headerTintColor: appTtheme.headerText,
           headerStyle: { backgroundColor: appTtheme.headerBg}  }}
        />
        <Stack.Screen
          name="receipt/edit/[id]"
          options={{ title: 'Edit Receipt', headerShadowVisible: false, 
           headerTintColor: appTtheme.headerText,
           headerStyle: { backgroundColor: appTtheme.headerBg} }}
        />
      </Stack>
    </PaperProvider>
  );
}