import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { Chevron } from '../../src/components/Logo';
import { SystemMessage } from '../../src/components/SystemMessage';
import { AttributeBar } from '../../src/components/AttributeBar';
import { Button, Screen, T, haptic } from '../../src/components/ui';
import { ATTRS, ATTR_NAMES } from '../../src/engine/profile';
import { levelFromXp, rankForLevel } from '../../src/engine/levels';
import { usePlayer } from '../../src/store/player';
import { useTheme } from '../../src/theme/ThemeProvider';

export default function Result() {
  const router = useRouter();
  const { accent, c } = useTheme();
  const [phase, setPhase] = useState<'scan' | 'reveal'>('scan');
  const done = useRef(false);
  const xp = usePlayer((s) => s.xp);
  const attributes = usePlayer((s) => s.attributes);
  const message = usePlayer((s) => s.message);

  const pulse = useSharedValue(0.3);
  const pop = useSharedValue(0.88);
  const popOpacity = useSharedValue(0);
  const pulseStyle = useAnimatedStyle(() => ({ opacity: pulse.value }));
  const popStyle = useAnimatedStyle(() => ({ opacity: popOpacity.value, transform: [{ scale: pop.value }] }));

  useEffect(() => {
    if (!done.current) {
      done.current = true;
      usePlayer.getState().finishOnboarding();
    }
    pulse.value = withRepeat(withTiming(1, { duration: 700 }), -1, true);
    const t = setTimeout(() => {
      setPhase('reveal');
      haptic('success');
      popOpacity.value = withTiming(1, { duration: 250 });
      pop.value = withSpring(1, { damping: 24, stiffness: 140, mass: 1 });
    }, 1600);
    return () => clearTimeout(t);
  }, [pulse, pop, popOpacity]);

  const { level } = levelFromXp(xp);

  if (phase === 'scan') {
    return (
      <Screen>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20 }}>
          <Animated.View style={pulseStyle}>
            <Chevron size={72} color={accent} />
          </Animated.View>
          <T v="body" color={c.textDim}>
            Checking your answers...
          </T>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 32 }}>
        <Animated.View style={[{ alignItems: 'center', marginBottom: 28 }, popStyle]}>
          <T v="caption">Your starting rank</T>
          <T v="display" color={accent} style={{ fontSize: 96, lineHeight: 104 }}>
            {rankForLevel(level)}
          </T>
          <T v="headline">Level {level}</T>
        </Animated.View>
        {ATTRS.map((a) => (
          <AttributeBar key={a} name={ATTR_NAMES[a]} value={attributes[a]} />
        ))}
        {message ? (
          <View style={{ marginTop: 12 }}>
            <SystemMessage text={message} />
          </View>
        ) : null}
      </ScrollView>
      <View style={{ padding: 20, paddingBottom: 28 }}>
        <Button
          label="Start training"
          onPress={() => {
            usePlayer.getState().clearMessage();
            router.replace('/(tabs)');
          }}
        />
      </View>
    </Screen>
  );
}
