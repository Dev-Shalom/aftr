import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeProvider';

export function Bar({ value, max = 1, height = 8 }: { value: number; max?: number; height?: number }) {
  const { c, accent } = useTheme();
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withTiming(max > 0 ? Math.min(1, value / max) : 0, { duration: 700, easing: Easing.out(Easing.cubic) });
  }, [value, max, p]);
  const fill = useAnimatedStyle(() => ({ width: `${p.value * 100}%` }));
  return (
    <View style={{ height, borderRadius: 999, backgroundColor: c.surface2, overflow: 'hidden' }}>
      <Animated.View style={[{ height, backgroundColor: accent, borderRadius: 999 }, fill]} />
    </View>
  );
}
