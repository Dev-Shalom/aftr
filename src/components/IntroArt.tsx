import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Polygon } from 'react-native-svg';
import Animated, {
  Easing,
  SharedValue,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeProvider';
import { A_POINTS } from './Logo';
import { EASE_IN_OUT, EASE_OUT } from '../lib/motion';

const AnimatedPolygon = Animated.createAnimatedComponent(Polygon);

const PTS = A_POINTS.split(' ').map((p) => p.split(',').map(Number) as [number, number]);
const PERIM = PTS.reduce((sum, p, i) => {
  const q = PTS[(i + 1) % PTS.length];
  return sum + Math.hypot(q[0] - p[0], q[1] - p[1]);
}, 0);

/** The AFTR chevron with an accent outline that traces itself. */
export function DrawnChevron({ width = 113, loop = false, delay = 250 }: { width?: number; loop?: boolean; delay?: number }) {
  const { accent } = useTheme();
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = loop
      ? withRepeat(withSequence(withTiming(1, { duration: 1100, easing: EASE_IN_OUT }), withTiming(0, { duration: 0 })), -1)
      : withDelay(delay, withTiming(1, { duration: 1500, easing: EASE_IN_OUT }));
  }, [loop, delay, p]);
  const props = useAnimatedProps(() => ({
    strokeDashoffset: PERIM * (1 - p.value),
    strokeOpacity: loop ? 1 : interpolate(p.value, [0, 0.85, 1], [1, 1, 0.3]),
  }));
  const k = width / 120.7;
  return (
    <Svg width={128.7 * k} height={85.5 * k} viewBox="-4 -4 128.7 85.5">
      {loop ? null : <Polygon points={A_POINTS} fill="#FFFFFF" />}
      <AnimatedPolygon
        points={A_POINTS}
        fill="none"
        stroke={accent}
        strokeWidth={2.2}
        strokeLinejoin="miter"
        strokeDasharray={`${PERIM} ${PERIM}`}
        animatedProps={props}
      />
    </Svg>
  );
}

const RINGS = [
  { r: 96, dash: '1 9', op: 0.5, ms: 50000, dir: 1 },
  { r: 138, dash: '22 12', op: 0.34, ms: 80000, dir: -1 },
  { r: 188, dash: '2 14', op: 0.42, ms: 110000, dir: 1 },
  { r: 246, dash: '40 16', op: 0.26, ms: 140000, dir: -1 },
  { r: 312, dash: '1 7', op: 0.32, ms: 170000, dir: 1 },
];

function Ring({ cfg, i, cx, cy, suck }: { cfg: (typeof RINGS)[number]; i: number; cx: number; cy: number; suck: SharedValue<number> }) {
  const appear = useSharedValue(0);
  const rot = useSharedValue(0);
  useEffect(() => {
    appear.value = withDelay(200 + i * 110, withTiming(1, { duration: 1100, easing: EASE_OUT }));
    rot.value = withRepeat(withTiming(360 * cfg.dir, { duration: cfg.ms, easing: Easing.linear }), -1, false);
  }, [appear, rot, cfg, i]);
  const style = useAnimatedStyle(() => ({
    opacity: appear.value,
    transform: [
      { rotate: `${rot.value + suck.value * cfg.dir * 260}deg` },
      { scale: interpolate(appear.value, [0, 1], [0.6, 1]) },
    ],
  }));
  const size = cfg.r * 2 + 4;
  return (
    <Animated.View style={[{ position: 'absolute', left: cx - cfg.r - 2, top: cy - cfg.r - 2, width: size, height: size }, style]}>
      <Svg width={size} height={size}>
        <Circle cx={cfg.r + 2} cy={cfg.r + 2} r={cfg.r} fill="none" stroke="#FFFFFF" strokeOpacity={cfg.op} strokeWidth={1.2} strokeDasharray={cfg.dash} />
      </Svg>
    </Animated.View>
  );
}


const TICK_R = 118;
const TICKS = Array.from({ length: 72 }, (_, i) => {
  const a = (i * 5 * Math.PI) / 180;
  const long = i % 18 === 0;
  const r1 = TICK_R - (long ? 10 : 4);
  const c = TICK_R + 4;
  return { x1: c + Math.cos(a) * r1, y1: c + Math.sin(a) * r1, x2: c + Math.cos(a) * TICK_R, y2: c + Math.sin(a) * TICK_R, long };
});

function TickRing({ cx, cy, suck }: { cx: number; cy: number; suck: SharedValue<number> }) {
  const appear = useSharedValue(0);
  const rot = useSharedValue(0);
  useEffect(() => {
    appear.value = withDelay(450, withTiming(1, { duration: 1000, easing: EASE_OUT }));
    rot.value = withRepeat(withTiming(-360, { duration: 90000, easing: Easing.linear }), -1, false);
  }, [appear, rot]);
  const style = useAnimatedStyle(() => ({
    opacity: appear.value,
    transform: [{ rotate: `${rot.value - suck.value * 300}deg` }, { scale: interpolate(appear.value, [0, 1], [0.7, 1]) }],
  }));
  const size = TICK_R * 2 + 8;
  return (
    <Animated.View style={[{ position: 'absolute', left: cx - TICK_R - 4, top: cy - TICK_R - 4, width: size, height: size }, style]}>
      <Svg width={size} height={size}>
        {TICKS.map((t, i) => (
          <Line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke="#FFFFFF" strokeOpacity={t.long ? 0.7 : 0.3} strokeWidth={t.long ? 1.6 : 1} />
        ))}
      </Svg>
    </Animated.View>
  );
}

/** Rings, a breathing accent halo and the chevron. `suck` pulls it all into the centre. */
export function IntroArt({ suck, cx, cy }: { suck: SharedValue<number>; cx: number; cy: number }) {
  const { accent } = useTheme();
  const breathe = useSharedValue(0);
  useEffect(() => {
    breathe.value = withDelay(1200, withRepeat(withTiming(1, { duration: 2200, easing: EASE_IN_OUT }), -1, true));
  }, [breathe]);
  const halo = useAnimatedStyle(() => ({
    opacity: interpolate(breathe.value, [0, 1], [0, 0.5]),
    transform: [{ scale: interpolate(breathe.value, [0, 1], [0.94, 1.1]) }],
  }));
  const group = useAnimatedStyle(() => ({
    opacity: interpolate(suck.value, [0, 0.8, 1], [1, 1, 0]),
    transform: [{ scale: interpolate(suck.value, [0, 1], [1, 0.03]) }],
  }));
  const CH = 113;
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, group]}>
      <TickRing cx={cx} cy={cy} suck={suck} />
      {RINGS.map((cfg, i) => (
        <Ring key={cfg.r} cfg={cfg} i={i} cx={cx} cy={cy} suck={suck} />
      ))}
      <Animated.View style={[{ position: 'absolute', left: cx - 70, top: cy - 70, width: 140, height: 140 }, halo]}>
        <Svg width={140} height={140}>
          <Circle cx={70} cy={70} r={66} fill="none" stroke={accent} strokeWidth={1.2} />
        </Svg>
      </Animated.View>
      <View style={{ position: 'absolute', left: cx - (CH * 128.7) / 241.4, top: cy - (CH * 85.5) / 241.4 }}>
        <DrawnChevron width={CH} />
      </View>
    </Animated.View>
  );
}
