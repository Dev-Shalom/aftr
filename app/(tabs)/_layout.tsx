import React, { useEffect, useState } from 'react';
import { Pressable, Text } from 'react-native';
import { Tabs } from 'expo-router';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { haptic } from '../../src/components/ui';
import { SPRING } from '../../src/lib/motion';
import { useTheme } from '../../src/theme/ThemeProvider';

type TabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

function AftrTabBar({ state, descriptors, emitter, navigateToTab, insets }: TabBarProps) {
  const { c, accent, f } = useTheme();
  const [w, setW] = useState(0);
  const x = useSharedValue(0);
  const tabW = w / state.routes.length;

  useEffect(() => {
    if (w > 0) x.value = withSpring(state.index * tabW, SPRING.standard);
  }, [state.index, tabW, w, x]);

  const bar = useAnimatedStyle(() => ({ transform: [{ translateX: x.value + tabW / 2 - 10 }] }));

  return (
    <Animated.View
      entering={FadeIn.delay(250).duration(500)}
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={{
        flexDirection: 'row',
        backgroundColor: c.bg,
        borderTopWidth: 1,
        borderTopColor: c.border,
        paddingBottom: insets.bottom,
        height: 58 + insets.bottom,
      }}
    >
      {w > 0 ? (
        <Animated.View style={[{ position: 'absolute', top: -1, left: 0, width: 20, height: 3, borderRadius: 2, backgroundColor: accent }, bar]} />
      ) : null}
      {state.routes.map((route, i) => {
        const focused = state.index === i;
        const title = descriptors[route.key].options.title ?? route.name;
        const onPress = () => {
          const e = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !e.defaultPrevented) {
            haptic('tick');
            navigateToTab(route.key);
          }
        };
        return (
          <Pressable key={route.key} onPress={onPress} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }} accessibilityRole="button" accessibilityLabel={title}>
            <Text style={{ fontFamily: f.bodyMedium, fontSize: 13, color: focused ? accent : c.textDim }}>{title}</Text>
          </Pressable>
        );
      })}
    </Animated.View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <AftrTabBar {...props} />} screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Tabs.Screen name="index" options={{ title: 'Today' }} />
      <Tabs.Screen name="train" options={{ title: 'Train' }} />
      <Tabs.Screen name="progress" options={{ title: 'Progress' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
