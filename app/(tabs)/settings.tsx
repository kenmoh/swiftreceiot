// app/(tabs)/settings.tsx
import React from 'react';
import { View, Text, Linking } from 'react-native';
import { Button, List, Switch } from 'react-native-paper';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const openPrivacy = () => Linking.openURL('https://yourdomain.com/privacy');
  const openSource = () => Linking.openURL('https://github.com/yourname/receiptgen');

  return (
    <View style={{ flex: 1, backgroundColor: isDark ? '#0f172a' : '#f1f5f9', padding: 16 }}>
      <List.Section>
        <List.Subheader>Appearance</List.Subheader>
        <List.Item
          title={isDark ? "Dark Mode": "Light Mode"}
          description="System default"
          right={() => <Switch value={isDark} disabled />}
        />

        <List.Subheader>Legal</List.Subheader>
      

        <List.Subheader>App Info</List.Subheader>
        <List.Item title="Version" description="1.0.0 (Offline)" />
      </List.Section>

      <View style={{ flex: 1, justifyContent: 'flex-end', marginBottom: 24 }}>
        <Text style={{ textAlign: 'center', color: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }}>
          © {new Date().getFullYear()} ReceiptGen • Fully Offline
        </Text>
      </View>
    </View>
  );
}