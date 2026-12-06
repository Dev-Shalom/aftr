import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeProvider';
import { EASE_OUT } from '../lib/motion';

export function Bar({ value, max = 1, height = 8, delay = 0 }: { value: number; max?: number; height?: number; delay?: number }) {
  const { c, accent } = useTheme();
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(delay, withTiming(max > 0 ? Math.min(1, value / max) : 0, { duration: 800, easing: EASE_OUT }));
  }, [value, max, delay, p]);
  const fill = useAnimatedStyle(() => ({ width: `${p.value * 100}%` }));
  return (
    <View style={{ height, borderRadius: 999, backgroundColor: c.surface2, overflow: 'hidden' }}>
      <Animated.View style={[{ height, backgroundColor: accent, borderRadius: 999 }, fill]} />
    </View>
  );
}
