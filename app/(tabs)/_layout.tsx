import { Tabs } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Platform, useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {lightTheme, darkTheme} from '@/utils/utils'

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme

  // const theme = colorScheme === 'dark' ? {
  //   bg: '#0f172a',
  //   tabBarBg: '#1e293b',
  //   activeColor: '#3b82f6',
  //   inactiveColor: '#94a3b8',
  //   headerBg: '#1e293b',
  //   headerText: '#f1f5f9',
  //   border: '#334155',
  // } : {
  //   bg: '#f8fafc',
  //   tabBarBg: '#ffffff',
  //   activeColor: '#3b82f6',
  //   inactiveColor: '#64748b',
  //   headerBg: '#3b82f6',
  //   headerText: '#ffffff',
  //   border: '#e2e8f0',
  // };
  
  const tabBarHeight = Platform.select({
    ios: 84 + insets.bottom,
    android: 65,
    default: 60,
  });

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.activeColor,
        tabBarInactiveTintColor: theme.inactiveColor,
        tabBarStyle: {
          backgroundColor: theme.tabBarBg,
          borderTopWidth: 1,
          borderTopColor: theme.border,
          height: tabBarHeight,
          paddingBottom: Platform.OS === 'ios' ? insets.bottom : 8,
          paddingTop: 8,
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          height: 90, 
          // position: 'absolute'


        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginBottom: Platform.OS === 'android' ? 4 : 0,
        },
        tabBarIconStyle: {
          marginTop: Platform.OS === 'android' ? 4 : 0,
        },
        headerStyle: {
          backgroundColor: theme.headerBg,
          elevation: 4,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        },
        headerTintColor: theme.headerText,
        headerTitleStyle: {
          fontWeight: '700',
          fontSize: 20,
        },
        
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Receipts',
          tabBarIcon: ({ color, size, focused }) => (
            <MaterialCommunityIcons 
              name={focused ? "receipt" : "receipt-outline"} 
              color={color} 
              size={size} 
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size, focused }) => (
            <MaterialCommunityIcons 
              name={focused ? "cog" : "cog-outline"} 
              color={color} 
              size={size} 
            />
          ),
        }}
      />
    </Tabs>
  );
}