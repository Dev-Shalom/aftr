import React from 'react';
import { Pressable, StyleProp, Text, TextProps, TextStyle, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeProvider';
import { useSettings } from '../store/settings';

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
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const primary = variant === 'primary';
  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => (scale.value = withSpring(0.97, { damping: 18, stiffness: 320, mass: 0.8 }))}
      onPressOut={() => (scale.value = withSpring(1, { damping: 18, stiffness: 320, mass: 0.8 }))}
      onPress={() => {
        haptic('light');
        onPress();
      }}
    >
      <Animated.View
        style={[
          {
            minHeight: 54,
            borderRadius: 10,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 20,
            backgroundColor: primary ? (disabled ? c.surface2 : accent) : 'transparent',
            borderWidth: primary ? 0 : 1,
            borderColor: c.border,
          },
          anim,
          style,
        ]}
      >
        <Text style={{ fontFamily: f.bodySemi, fontSize: 16, color: primary ? (disabled ? c.textFaint : onAccent) : c.text }}>
          {label}
        </Text>
      </Animated.View>
    </Pressable>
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
