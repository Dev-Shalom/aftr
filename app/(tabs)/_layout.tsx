import React from 'react';
import { ColorValue, View } from 'react-native';
import { Tabs } from 'expo-router';
import { useTheme } from '../../src/theme/ThemeProvider';

export default function TabsLayout() {
  const { c, accent, f } = useTheme();
  const bar = ({ color, focused }: { color: ColorValue; focused: boolean }) => (
    <View style={{ width: focused ? 20 : 6, height: 3, borderRadius: 2, backgroundColor: color, marginTop: 4 }} />
  );
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: accent,
        tabBarInactiveTintColor: c.textFaint,
        tabBarStyle: { backgroundColor: c.bg, borderTopColor: c.border, borderTopWidth: 1, height: 64 },
        tabBarLabelStyle: { fontFamily: f.bodyMedium, fontSize: 12, marginBottom: 6 },
        tabBarIcon: bar,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Today' }} />
      <Tabs.Screen name="train" options={{ title: 'Train' }} />
      <Tabs.Screen name="progress" options={{ title: 'Progress' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
