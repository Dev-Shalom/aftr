import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeProvider';
import { Chevron } from './Logo';
import { T } from './ui';

function Pulse({ size, color }: { size: number; color: string }) {
  const o = useSharedValue(0.25);
  useEffect(() => {
    o.value = withRepeat(withTiming(1, { duration: 900 }), -1, true);
  }, [o]);
  const s = useAnimatedStyle(() => ({ opacity: o.value }));
  return (
    <Animated.View
      style={[{ position: 'absolute', width: size + 8, height: size + 8, borderRadius: 999, borderWidth: 1.5, borderColor: color }, s]}
    />
  );
}

/** Seven days of the current run. Filled = done, pulsing ring = the day to complete next. */
export function StreakLadder({ current, doneToday }: { current: number; doneToday: boolean }) {
  const { c, accent, onAccent } = useTheme();
  const next = doneToday ? -1 : current + 1;
  const base = Math.max(1, current - 2);
  const days = Array.from({ length: 7 }, (_, i) => base + i);
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        {days.map((n) => {
          const done = n <= current;
          const big = n % 7 === 0;
          const size = big ? 34 : 26;
          return (
            <View key={n} style={{ width: 40, alignItems: 'center', justifyContent: 'center', height: 44 }}>
              {n === next ? <Pulse size={size} color={accent} /> : null}
              <View
                style={{
                  width: size,
                  height: size,
                  borderRadius: 999,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: done ? accent : 'transparent',
                  borderWidth: 1,
                  borderColor: done ? accent : c.border,
                }}
              >
                {done ? <Chevron size={big ? 16 : 12} color={onAccent} /> : null}
              </View>
            </View>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {days.map((n) => (
          <View key={n} style={{ width: 40, alignItems: 'center' }}>
            <T v="caption" color={n <= current ? accent : c.textFaint}>
              {n}
            </T>
          </View>
        ))}
      </View>
    </View>
  );
}
