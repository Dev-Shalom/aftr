import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { OnboardFrame } from '../../src/components/OnboardFrame';
import { Button, Card, haptic, T } from '../../src/components/ui';
import { DISCIPLINES, QUESTIONS } from '../../src/data/onboarding';
import { usePlayer } from '../../src/store/player';
import { useTheme } from '../../src/theme/ThemeProvider';

export default function Levels() {
  const router = useRouter();
  const { tint } = useTheme();
  const disciplines = usePlayer((s) => s.disciplines);
  const answers = usePlayer((s) => s.answers);
  const setAnswer = usePlayer((s) => s.setAnswer);
  const [i, setI] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const list = useMemo(
    () => disciplines.flatMap((d) => QUESTIONS[d].map((q) => ({ d, q }))),
    [disciplines],
  );

  useEffect(() => {
    if (list.length === 0) router.replace('/onboarding/result');
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [list.length, router]);

  const item = list[i];
  if (!item) return null;
  const name = DISCIPLINES.find((x) => x.id === item.d)?.name ?? '';

  const pick = (score: number) => {
    haptic('light');
    setAnswer(item.q.id, score);
    timer.current = setTimeout(() => {
      if (i + 1 >= list.length) router.push('/onboarding/result');
      else setI(i + 1);
    }, 220);
  };

  return (
    <OnboardFrame
      step={3}
      title={item.q.text}
      subtitle={`${name}. Question ${i + 1} of ${list.length}.`}
      scroll
      footer={
        i > 0 ? (
          <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
            <Button label="Back" variant="ghost" onPress={() => setI(i - 1)} />
          </View>
        ) : null
      }
    >
      {item.q.options.map((o) => {
        const on = answers[item.q.id] === o.score;
        return (
          <Pressable key={o.label} onPress={() => pick(o.score)}>
            <Card active={on} style={on ? { backgroundColor: tint(0.08) } : undefined}>
              <T v="body">{o.label}</T>
            </Card>
          </Pressable>
        );
      })}
    </OnboardFrame>
  );
}
