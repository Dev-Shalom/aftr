import React from 'react';
import { ScrollView, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { Button, Screen, T } from './ui';

export const ONBOARD_STEPS = 3;

export function OnboardFrame({
  step,
  title,
  subtitle,
  children,
  cta,
  onCta,
  ctaDisabled,
  scroll,
  footer,
}: {
  step: number;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  cta?: string;
  onCta?: () => void;
  ctaDisabled?: boolean;
  scroll?: boolean;
  footer?: React.ReactNode;
}) {
  const { c, accent } = useTheme();
  const Body = scroll ? ScrollView : View;
  return (
    <Screen>
      <View style={{ paddingHorizontal: 20, paddingTop: 12 }}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {Array.from({ length: ONBOARD_STEPS }, (_, i) => (
            <View key={i} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i < step ? accent : c.border }} />
          ))}
        </View>
        <T v="title" style={{ marginTop: 28 }}>
          {title}
        </T>
        {subtitle ? (
          <T v="body" color={c.textDim} style={{ marginTop: 8 }}>
            {subtitle}
          </T>
        ) : null}
      </View>
      <Body style={{ flex: 1 }} contentContainerStyle={scroll ? { padding: 20, gap: 10 } : undefined}>
        {scroll ? children : <View style={{ flex: 1, justifyContent: 'center' }}>{children}</View>}
      </Body>
      {footer}
      {cta ? (
        <View style={{ padding: 20, paddingBottom: 28 }}>
          <Button label={cta} onPress={onCta ?? (() => {})} disabled={ctaDisabled} />
        </View>
      ) : null}
    </Screen>
  );
}
