import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeProvider';
import { SPRING } from '../lib/motion';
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

function Node({ done, size, next }: { done: boolean; size: number; next: boolean }) {
  const { c, accent, onAccent } = useTheme();
  const p = useSharedValue(done ? 1 : 0);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    p.value = done ? withSpring(1, SPRING.snappy) : withTiming(0, { duration: 200 });
  }, [done, p]);
  const box = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(Math.min(1, p.value), [0, 1], [c.bg, accent]),
    borderColor: interpolateColor(Math.min(1, p.value), [0, 1], [c.border, accent]),
    transform: [{ scale: 0.9 + 0.1 * p.value }],
  }));
  const mark = useAnimatedStyle(() => ({ opacity: Math.min(1, p.value), transform: [{ scale: p.value }] }));
  return (
    <View style={{ width: 40, alignItems: 'center', justifyContent: 'center', height: 44 }}>
      {next ? <Pulse size={size} color={accent} /> : null}
      <Animated.View style={[{ width: size, height: size, borderRadius: 999, alignItems: 'center', justifyContent: 'center', borderWidth: 1 }, box]}>
        <Animated.View style={mark}>
          <Chevron size={size > 30 ? 16 : 12} color={onAccent} />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

/** Seven days of the current run. Filled = done, pulsing ring = the day to complete next. */
export function StreakLadder({ current, doneToday }: { current: number; doneToday: boolean }) {
  const { c, accent } = useTheme();
  const next = doneToday ? -1 : current + 1;
  const base = Math.max(1, current - 2);
  const days = Array.from({ length: 7 }, (_, i) => base + i);
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        {days.map((n) => (
          <Node key={n} done={n <= current} size={n % 7 === 0 ? 34 : 26} next={n === next} />
        ))}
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
