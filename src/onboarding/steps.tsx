import React, { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, {
  Easing,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { AttributeBar } from '../components/AttributeBar';
import { DrawnChevron } from '../components/IntroArt';
import { Chevron } from '../components/Logo';
import { SystemMessage } from '../components/SystemMessage';
import { WheelPicker } from '../components/WheelPicker';
import { Button, OptionCard, T } from '../components/ui';
import { DISCIPLINES, Discipline, Question } from '../data/onboarding';
import { levelFromXp, rankForLevel } from '../engine/levels';
import { ATTRS, ATTR_NAMES, Attributes } from '../engine/profile';
import { EASE_OUT, SPRING, rise } from '../lib/motion';
import { useTheme } from '../theme/ThemeProvider';

export function Heading({ title, subtitle, delay = 60 }: { title: string; subtitle?: string; delay?: number }) {
  const { c } = useTheme();
  return (
    <Animated.View entering={rise(delay)}>
      <T v="title">{title}</T>
      {subtitle ? (
        <T v="body" color={c.textDim} style={{ marginTop: 8 }}>
          {subtitle}
        </T>
      ) : null}
    </Animated.View>
  );
}

export function AgeStep({ age, onAge, onContinue }: { age: number; onAge: (n: number) => void; onContinue: () => void }) {
  return (
    <View style={{ flex: 1 }}>
      <Heading title="How old are you?" subtitle="Scroll to pick your age. We use it to set a safe starting pace." />
      <Animated.View entering={rise(160, 24, 700)} style={{ flex: 1, justifyContent: 'center' }}>
        <WheelPicker min={13} max={80} value={age} onChange={onAge} suffix="years" />
      </Animated.View>
      <Animated.View entering={rise(260)}>
        <Button label="Continue" onPress={onContinue} />
      </Animated.View>
    </View>
  );
}

function Mark({ on }: { on: boolean }) {
  const { accent } = useTheme();
  const p = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    p.value = on ? withSpring(1, SPRING.snappy) : withTiming(0, { duration: 160 });
  }, [on, p]);
  const s = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ scale: 0.4 + 0.6 * p.value }] }));
  return (
    <Animated.View style={s}>
      <Chevron size={20} color={accent} />
    </Animated.View>
  );
}

export function TypesStep({
  selected,
  onToggle,
  onContinue,
}: {
  selected: Discipline[];
  onToggle: (d: Discipline) => void;
  onContinue: () => void;
}) {
  const { c } = useTheme();
  return (
    <View style={{ flex: 1 }}>
      <Heading title="What do you want to train?" subtitle="Pick one or more. You can change this later." />
      <ScrollView style={{ flex: 1, marginTop: 20 }} contentContainerStyle={{ gap: 10, paddingBottom: 12 }} showsVerticalScrollIndicator={false}>
        {DISCIPLINES.map((d, i) => {
          const on = selected.includes(d.id);
          return (
            <Animated.View key={d.id} entering={rise(140 + i * 60)}>
              <OptionCard on={on} onPress={() => onToggle(d.id)}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <View style={{ flex: 1 }}>
                    <T v="headline">{d.name}</T>
                    <T v="caption" color={c.textDim}>
                      {d.blurb}
                    </T>
                  </View>
                  <Mark on={on} />
                </View>
              </OptionCard>
            </Animated.View>
          );
        })}
      </ScrollView>
      <Animated.View entering={rise(160 + DISCIPLINES.length * 60)}>
        <Button label="Continue" onPress={onContinue} disabled={selected.length === 0} />
      </Animated.View>
    </View>
  );
}

export function LevelsStep({
  question,
  discipline,
  index,
  total,
  selected,
  onPick,
}: {
  question: Question;
  discipline: string;
  index: number;
  total: number;
  selected: number | undefined;
  onPick: (score: number) => void;
}) {
  return (
    <View style={{ flex: 1 }}>
      <Heading title={question.text} subtitle={`${discipline}. Question ${index + 1} of ${total}.`} />
      <ScrollView style={{ flex: 1, marginTop: 20 }} contentContainerStyle={{ gap: 10, paddingBottom: 12 }} showsVerticalScrollIndicator={false}>
        {question.options.map((o, i) => (
          <Animated.View key={o.label} entering={rise(140 + i * 50)}>
            <OptionCard on={selected === o.score} onPress={() => onPick(o.score)}>
              <T v="body">{o.label}</T>
            </OptionCard>
          </Animated.View>
        ))}
      </ScrollView>
    </View>
  );
}

const SCAN_LINES = ['Reading your answers', 'Setting your stats', 'Preparing your quests'];

export function ScanStep({ onDone }: { onDone: () => void }) {
  const { c, accent } = useTheme();
  const [i, setI] = useState(0);
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withTiming(1, { duration: 2500, easing: Easing.linear });
    const t1 = setTimeout(() => setI(1), 830);
    const t2 = setTimeout(() => setI(2), 1660);
    const t3 = setTimeout(onDone, 2600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const fill = useAnimatedStyle(() => ({ width: `${p.value * 100}%` }));
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 28 }}>
      <Animated.View entering={rise(0, 10, 500)}>
        <DrawnChevron width={96} loop />
      </Animated.View>
      <View style={{ height: 24, alignSelf: 'stretch' }}>
        <Animated.View
          key={i}
          entering={rise(60, 8, 420)}
          exiting={FadeOut.duration(160)}
          style={{ position: 'absolute', left: 0, right: 0, alignItems: 'center' }}
        >
          <T v="body" color={c.textDim}>
            {SCAN_LINES[i]}
          </T>
        </Animated.View>
      </View>
      <View style={{ width: 160, height: 3, borderRadius: 2, backgroundColor: c.border, overflow: 'hidden' }}>
        <Animated.View style={[{ height: 3, backgroundColor: accent }, fill]} />
      </View>
    </View>
  );
}

export function ResultStep({
  xp,
  attributes,
  message,
  onStart,
}: {
  xp: number;
  attributes: Attributes;
  message: string | null;
  onStart: () => void;
}) {
  const { accent } = useTheme();
  const pop = useSharedValue(0);
  useEffect(() => {
    pop.value = withDelay(80, withSpring(1, SPRING.gentle));
  }, [pop]);
  const popStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, pop.value * 1.6), transform: [{ scale: 0.82 + 0.18 * pop.value }] }));
  const { level } = levelFromXp(xp);
  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 12 }}>
        <Animated.View style={[{ alignItems: 'center', marginBottom: 26 }, popStyle]}>
          <T v="caption">Your starting rank</T>
          <T v="display" color={accent} style={{ fontSize: 96, lineHeight: 104 }}>
            {rankForLevel(level)}
          </T>
          <T v="headline">Level {level}</T>
        </Animated.View>
        {ATTRS.map((a, i) => (
          <Animated.View key={a} entering={rise(420 + i * 90)}>
            <AttributeBar name={ATTR_NAMES[a]} value={attributes[a]} delay={520 + i * 110} />
          </Animated.View>
        ))}
        {message ? (
          <Animated.View entering={rise(980)} style={{ marginTop: 10 }}>
            <SystemMessage text={message} />
          </Animated.View>
        ) : null}
      </ScrollView>
      <Animated.View entering={rise(1150)}>
        <Button label="Start training" onPress={onStart} />
      </Animated.View>
    </View>
  );
}
