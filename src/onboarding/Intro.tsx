import React, { useRef } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { Extrapolation, interpolate, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { IntroArt } from '../components/IntroArt';
import { Wordmark } from '../components/Logo';
import { Button, T, haptic } from '../components/ui';
import { EASE_SUCK, rise } from '../lib/motion';
import { useTheme } from '../theme/ThemeProvider';

export function Intro({ onSucked }: { onSucked: () => void }) {
  const { c } = useTheme();
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const suck = useSharedValue(0);
  const started = useRef(false);

  const textStyle = useAnimatedStyle(() => ({
    opacity: interpolate(suck.value, [0, 0.55], [1, 0], Extrapolation.CLAMP),
    transform: [{ translateY: -suck.value * H * 0.22 }, { scale: interpolate(suck.value, [0, 1], [1, 0.5]) }],
  }));
  const btnStyle = useAnimatedStyle(() => ({
    opacity: interpolate(suck.value, [0, 0.3], [1, 0], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(suck.value, [0, 0.3], [1, 0.92], Extrapolation.CLAMP) }],
  }));

  const start = () => {
    if (started.current) return;
    started.current = true;
    haptic('medium');
    suck.value = withTiming(1, { duration: 780, easing: EASE_SUCK }, (finished) => {
      if (finished) runOnJS(onSucked)();
    });
  };

  return (
    <View style={StyleSheet.absoluteFill}>
      <IntroArt suck={suck} cx={W / 2} cy={H / 2} />
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingBottom: insets.bottom + 24, alignItems: 'center' }}>
        <Animated.View style={[{ alignItems: 'center' }, textStyle]}>
          <Animated.View entering={rise(500, 14)}>
            <Wordmark width={210} />
          </Animated.View>
          <Animated.View entering={rise(750, 14)} style={{ marginTop: 14 }}>
            <T v="body" color={c.textDim} style={{ textAlign: 'center' }}>
              Every workout levels you up.
            </T>
          </Animated.View>
        </Animated.View>
        <Animated.View style={[{ width: '100%', marginTop: 28 }, btnStyle]}>
          <Animated.View entering={rise(1000, 14)}>
            <Button label="Get started" onPress={start} />
          </Animated.View>
        </Animated.View>
      </View>
    </View>
  );
}
