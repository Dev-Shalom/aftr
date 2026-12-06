import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import Animated, {
  FadeIn,
  FadeOut,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { PortalBurst } from '../components/Portal';
import { PressableScale, haptic } from '../components/ui';
import { DISCIPLINES, QUESTIONS } from '../data/onboarding';
import { EASE_BURST, EASE_IN_OUT, EASE_OUT, emerge, slideIn, slideOut } from '../lib/motion';
import { flags } from '../lib/flags';
import { usePlayer } from '../store/player';
import { useTheme } from '../theme/ThemeProvider';
import { Intro } from './Intro';
import { AgeStep, LevelsStep, ResultStep, ScanStep, TypesStep } from './steps';

function Header({ step, canBack, onBack, top }: { step: number; canBack: boolean; onBack: () => void; top: number }) {
  const { c, accent } = useTheme();
  const p = useSharedValue(step / 3);
  useEffect(() => {
    p.value = withTiming(step / 3, { duration: 560, easing: EASE_OUT });
  }, [step, p]);
  const fill = useAnimatedStyle(() => ({ width: `${p.value * 100}%` }));
  return (
    <Animated.View
      entering={FadeIn.duration(450)}
      exiting={FadeOut.duration(200)}
      style={{ position: 'absolute', top: top + 8, left: 12, right: 20, flexDirection: 'row', alignItems: 'center', gap: 4, zIndex: 10 }}
    >
      <View style={{ width: 44, height: 44 }}>
        {canBack ? (
          <Animated.View entering={FadeIn.duration(250)} exiting={FadeOut.duration(150)}>
            <PressableScale onPress={onBack} feedback="tick" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
              <Svg width={22} height={22} viewBox="0 0 24 24">
                <Path d="M15 5L8 12L15 19" stroke={c.text} strokeWidth={2} fill="none" strokeLinecap="square" />
              </Svg>
            </PressableScale>
          </Animated.View>
        ) : null}
      </View>
      <View style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: c.border, overflow: 'hidden' }}>
        <Animated.View style={[{ height: 3, backgroundColor: accent }, fill]} />
      </View>
    </Animated.View>
  );
}

export default function OnboardingFlow() {
  const router = useRouter();
  const { c } = useTheme();
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [step, setStep] = useState(0);
  const [qi, setQi] = useState(0);
  const [age, setAge] = useState(() => usePlayer.getState().age);
  const dir = useSharedValue(1);
  const burst = useSharedValue(0);
  const leave = useSharedValue(0);
  const fromIntro = useRef(false);
  const lock = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const disciplines = usePlayer((s) => s.disciplines);
  const answers = usePlayer((s) => s.answers);
  const xp = usePlayer((s) => s.xp);
  const attributes = usePlayer((s) => s.attributes);
  const message = usePlayer((s) => s.message);

  const list = useMemo(() => disciplines.flatMap((d) => QUESTIONS[d].map((q) => ({ d, q }))), [disciplines]);

  useEffect(() => {
    lock.current = false;
  }, [step, qi]);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const go = useCallback((n: number, d: 1 | -1 = 1) => {
    dir.value = d;
    fromIntro.current = false;
    if (n === 3 && d === 1) setQi(0);
    setStep(n);
  }, [dir]);

  const onSucked = () => {
    dir.value = 1;
    fromIntro.current = true;
    setStep(1);
    burst.value = 0;
    burst.value = withTiming(1, { duration: 1300, easing: EASE_BURST });
    haptic('medium');
  };

  const onBack = () => {
    if (step === 3 && qi > 0) {
      dir.value = -1;
      setQi(qi - 1);
    } else if (step >= 2) {
      go(step - 1, -1);
    }
  };

  const onPick = (score: number) => {
    const item = list[qi];
    if (!item || lock.current) return;
    lock.current = true;
    usePlayer.getState().setAnswer(item.q.id, score);
    timer.current = setTimeout(() => {
      if (qi + 1 >= list.length) go(4);
      else {
        dir.value = 1;
        setQi(qi + 1);
      }
    }, 300);
  };

  const onScanDone = () => {
    usePlayer.getState().finishOnboarding();
    haptic('success');
    go(5);
  };

  const goTabs = () => router.replace('/(tabs)');
  const onEnter = () => {
    if (lock.current) return;
    lock.current = true;
    haptic('success');
    usePlayer.getState().clearMessage();
    flags.enterBurst = true;
    leave.value = withTiming(1, { duration: 340, easing: EASE_IN_OUT }, (finished) => {
      if (finished) runOnJS(goTabs)();
    });
  };

  const leaveStyle = useAnimatedStyle(() => ({
    opacity: 1 - leave.value,
    transform: [{ scale: 1 - 0.06 * leave.value }],
  }));

  const showHeader = step >= 1 && step <= 3;
  const item = list[qi];

  let content: React.ReactNode = null;
  if (step === 1) content = <AgeStep age={age} onAge={setAge} onContinue={() => { usePlayer.getState().setAge(age); go(2); }} />;
  else if (step === 2)
    content = (
      <TypesStep
        selected={disciplines}
        onToggle={(d) => usePlayer.getState().toggleDiscipline(d)}
        onContinue={() => go(list.length ? 3 : 4)}
      />
    );
  else if (step === 3 && item)
    content = (
      <LevelsStep
        question={item.q}
        discipline={DISCIPLINES.find((x) => x.id === item.d)?.name ?? ''}
        index={qi}
        total={list.length}
        selected={answers[item.q.id]}
        onPick={onPick}
      />
    );
  else if (step === 4) content = <ScanStep onDone={onScanDone} />;
  else if (step === 5) content = <ResultStep xp={xp} attributes={attributes} message={message} onStart={onEnter} />;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Animated.View style={[{ flex: 1 }, leaveStyle]}>
        {step === 0 ? (
          <Intro onSucked={onSucked} />
        ) : (
          <Animated.View
            key={`${step}:${step === 3 ? qi : 0}`}
            entering={step === 1 && fromIntro.current ? emerge() : slideIn(dir)}
            exiting={slideOut(dir)}
            style={[StyleSheet.absoluteFill, { paddingTop: insets.top + 68, paddingBottom: insets.bottom + 20, paddingHorizontal: 20 }]}
          >
            {content}
          </Animated.View>
        )}
        {showHeader ? <Header step={step} canBack={step >= 2} onBack={onBack} top={insets.top} /> : null}
      </Animated.View>
      <PortalBurst progress={burst} cx={W / 2} cy={H / 2} maxR={Math.hypot(W, H) * 0.75} />
    </View>
  );
}
