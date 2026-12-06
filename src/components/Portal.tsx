import React from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, { SharedValue, interpolate, useAnimatedProps } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeProvider';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Two thin rings that expand from a point, like a doorway opening. progress goes 0 to 1. */
export function PortalBurst({
  progress,
  cx,
  cy,
  maxR,
}: {
  progress: SharedValue<number>;
  cx: number;
  cy: number;
  maxR: number;
}) {
  const { accent } = useTheme();
  const a = useAnimatedProps(() => ({
    r: 8 + progress.value * maxR,
    strokeWidth: 6 - 4.5 * progress.value,
    opacity: interpolate(progress.value, [0, 0.05, 0.6, 1], [0, 1, 0.55, 0]),
  }));
  const b = useAnimatedProps(() => {
    const q = Math.max(0, progress.value - 0.12) / 0.88;
    return {
      r: 8 + q * maxR * 0.85,
      strokeWidth: 3 - 2 * q,
      opacity: interpolate(q, [0, 0.08, 0.6, 1], [0, 0.8, 0.35, 0]),
    };
  });
  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
      <AnimatedCircle cx={cx} cy={cy} fill="none" stroke={accent} animatedProps={a} />
      <AnimatedCircle cx={cx} cy={cy} fill="none" stroke="#FFFFFF" animatedProps={b} />
    </Svg>
  );
}
