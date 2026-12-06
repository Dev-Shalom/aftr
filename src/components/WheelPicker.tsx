import React, { memo, useCallback, useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  SharedValue,
  interpolate,
  runOnJS,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useAudioPlayer } from 'expo-audio';
import { useTheme } from '../theme/ThemeProvider';
import { useSettings } from '../store/settings';
import { haptic } from './ui';

const ITEM_H = 52;
const VISIBLE = 5;

const Row = memo(function Row({ label, index, scrollY }: { label: string; index: number; scrollY: SharedValue<number> }) {
  const { f, c } = useTheme();
  const style = useAnimatedStyle(() => {
    const d = Math.abs(scrollY.value - index * ITEM_H) / ITEM_H;
    return {
      opacity: interpolate(d, [0, 1, 2], [1, 0.5, 0.2], Extrapolation.CLAMP),
      transform: [{ scale: interpolate(d, [0, 1, 2], [1, 0.82, 0.66], Extrapolation.CLAMP) }],
    };
  });
  return (
    <Animated.View style={[{ height: ITEM_H, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Animated.Text style={{ fontFamily: f.bodySemi, fontSize: 34, color: c.text, fontVariant: ['tabular-nums'] }}>{label}</Animated.Text>
    </Animated.View>
  );
});

export function WheelPicker({
  min,
  max,
  value,
  onChange,
  suffix,
}: {
  min: number;
  max: number;
  value: number;
  onChange: (v: number) => void;
  suffix?: string;
}) {
  const { c, accent, f } = useTheme();
  const items = useMemo(() => Array.from({ length: max - min + 1 }, (_, i) => min + i), [min, max]);
  const ref = useRef<Animated.ScrollView>(null);
  const startIndex = Math.max(0, Math.min(items.length - 1, value - min));
  const scrollY = useSharedValue(startIndex * ITEM_H);
  const lastIndex = useSharedValue(startIndex);
  const player = useAudioPlayer(require('../../assets/click.wav'));
  const latest = useRef(onChange);
  latest.current = onChange;

  useEffect(() => {
    const id = requestAnimationFrame(() => ref.current?.scrollTo({ y: startIndex * ITEM_H, animated: false }));
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onIndex = useCallback(
    (i: number) => {
      haptic('tick');
      if (useSettings.getState().sound) {
        player.seekTo(0);
        player.play();
      }
      latest.current(items[i]);
    },
    [items, player],
  );

  const handler = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
    const i = Math.max(0, Math.min(items.length - 1, Math.round(e.contentOffset.y / ITEM_H)));
    if (i !== lastIndex.value) {
      lastIndex.value = i;
      runOnJS(onIndex)(i);
    }
  });

  const pad = ITEM_H * Math.floor(VISIBLE / 2);
  return (
    <View style={{ height: ITEM_H * VISIBLE, justifyContent: 'center' }}>
      <View pointerEvents="none" style={[styles.line, { top: pad, backgroundColor: c.border }]} />
      <View pointerEvents="none" style={[styles.line, { top: pad + ITEM_H, backgroundColor: c.border }]} />
      <Animated.ScrollView
        ref={ref}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_H}
        decelerationRate="fast"
        scrollEventThrottle={16}
        onScroll={handler}
        contentContainerStyle={{ paddingVertical: pad }}
      >
        {items.map((n, i) => (
          <Row key={n} label={String(n)} index={i} scrollY={scrollY} />
        ))}
      </Animated.ScrollView>
      {suffix ? (
        <View pointerEvents="none" style={[styles.suffix, { top: pad }]}>
          <Animated.Text style={{ fontFamily: f.bodyMedium, fontSize: 16, color: accent }}>{suffix}</Animated.Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { position: 'absolute', left: 40, right: 40, height: 1, zIndex: 2 },
  suffix: { position: 'absolute', right: 40, height: ITEM_H, justifyContent: 'center', zIndex: 3 },
});
