import React, { useEffect } from 'react';
import { Pressable, StyleProp, TextProps, TextStyle, View, ViewStyle, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeProvider';
import { useSettings } from '../store/settings';
import { EASE_OUT, SPRING } from '../lib/motion';

type Variant = 'display' | 'title' | 'headline' | 'body' | 'caption';

export function T({ v = 'body', color, style, ...rest }: TextProps & { v?: Variant; color?: string }) {
  const { c, f } = useTheme();
  const base: Record<Variant, TextStyle> = {
    display: { fontFamily: f.heading, fontSize: 40, lineHeight: 46 },
    title: { fontFamily: f.heading, fontSize: 28, lineHeight: 34 },
    headline: { fontFamily: f.headingSemi, fontSize: 20, lineHeight: 26 },
    body: { fontFamily: f.body, fontSize: 16, lineHeight: 24 },
    caption: { fontFamily: f.bodyMedium, fontSize: 13, lineHeight: 18 },
  };
  const dim = v === 'caption';
  return <Text {...rest} style={[base[v], { color: color ?? (dim ? c.textDim : c.text) }, style]} />;
}

export function Screen({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: c.bg }, style]} edges={['top', 'left', 'right']}>
      {children}
    </SafeAreaView>
  );
}

export function haptic(kind: 'tick' | 'light' | 'medium' | 'success' = 'light') {
  if (!useSettings.getState().haptics) return;
  if (kind === 'tick') Haptics.selectionAsync();
  else if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  else Haptics.impactAsync(kind === 'light' ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium);
}

/** Anything tappable gets the same soft press-in and spring release. */
export function PressableScale({
  children,
  onPress,
  disabled,
  scaleTo = 0.97,
  style,
  feedback = 'light',
}: {
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  scaleTo?: number;
  style?: StyleProp<ViewStyle>;
  feedback?: 'tick' | 'light' | 'medium' | null;
}) {
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => (scale.value = withSpring(scaleTo, SPRING.snappy))}
      onPressOut={() => (scale.value = withSpring(1, SPRING.snappy))}
      onPress={() => {
        if (feedback) haptic(feedback);
        onPress?.();
      }}
    >
      <Animated.View style={[anim, style]}>{children}</Animated.View>
    </Pressable>
  );
}

export function Button({
  label,
  onPress,
  disabled,
  variant = 'primary',
  style,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'ghost';
  style?: StyleProp<ViewStyle>;
}) {
  const { c, f, accent, onAccent } = useTheme();
  const primary = variant === 'primary';
  const en = useSharedValue(disabled ? 0 : 1);
  useEffect(() => {
    en.value = withTiming(disabled ? 0 : 1, { duration: 260, easing: EASE_OUT });
  }, [disabled, en]);
  const box = useAnimatedStyle(() => ({
    backgroundColor: primary ? interpolateColor(en.value, [0, 1], [c.surface2, accent]) : 'transparent',
  }));
  const text = useAnimatedStyle(() => ({
    color: primary ? interpolateColor(en.value, [0, 1], [c.textFaint, onAccent]) : c.text,
  }));
  return (
    <PressableScale disabled={disabled} onPress={onPress} style={style} feedback="light">
      <Animated.View
        style={[
          {
            minHeight: 54,
            borderRadius: 10,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 20,
            borderWidth: primary ? 0 : 1,
            borderColor: c.border,
          },
          box,
        ]}
      >
        <Animated.Text style={[{ fontFamily: f.bodySemi, fontSize: 16 }, text]}>{label}</Animated.Text>
      </Animated.View>
    </PressableScale>
  );
}

export function Card({ children, style, active }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; active?: boolean }) {
  const { c, accent } = useTheme();
  return (
    <View
      style={[
        { backgroundColor: c.surface1, borderRadius: 10, borderWidth: 1, borderColor: active ? accent : c.border, padding: 16 },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/** Selectable card: border and fill ease between states instead of snapping. */
export function OptionCard({
  on,
  onPress,
  children,
  style,
}: {
  on: boolean;
  onPress: () => void;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { c, accent, accentSoft } = useTheme();
  const p = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    p.value = withTiming(on ? 1 : 0, { duration: 240, easing: EASE_OUT });
  }, [on, p]);
  const box = useAnimatedStyle(() => ({
    borderColor: interpolateColor(p.value, [0, 1], [c.border, accent]),
    backgroundColor: interpolateColor(p.value, [0, 1], [c.surface1, accentSoft]),
  }));
  return (
    <PressableScale onPress={onPress} scaleTo={0.98} feedback="tick" style={style}>
      <Animated.View style={[{ borderRadius: 10, borderWidth: 1, padding: 16 }, box]}>{children}</Animated.View>
    </PressableScale>
  );
}
