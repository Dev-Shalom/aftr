import React from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { OnboardFrame } from '../../src/components/OnboardFrame';
import { Chevron } from '../../src/components/Logo';
import { Card, haptic, T } from '../../src/components/ui';
import { DISCIPLINES } from '../../src/data/onboarding';
import { usePlayer } from '../../src/store/player';
import { useTheme } from '../../src/theme/ThemeProvider';

export default function Types() {
  const router = useRouter();
  const { accent, c, tint } = useTheme();
  const selected = usePlayer((s) => s.disciplines);
  const toggle = usePlayer((s) => s.toggleDiscipline);
  return (
    <OnboardFrame
      step={2}
      title="What do you want to train?"
      subtitle="Pick one or more. You can change this later."
      scroll
      cta="Continue"
      ctaDisabled={selected.length === 0}
      onCta={() => router.push('/onboarding/levels')}
    >
      {DISCIPLINES.map((d) => {
        const on = selected.includes(d.id);
        return (
          <Pressable
            key={d.id}
            onPress={() => {
              haptic('light');
              toggle(d.id);
            }}
          >
            <Card active={on} style={on ? { backgroundColor: tint(0.08) } : undefined}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}>
                  <T v="headline">{d.name}</T>
                  <T v="caption" color={c.textDim}>
                    {d.blurb}
                  </T>
                </View>
                {on ? <Chevron size={20} color={accent} /> : null}
              </View>
            </Card>
          </Pressable>
        );
      })}
    </OnboardFrame>
  );
}
