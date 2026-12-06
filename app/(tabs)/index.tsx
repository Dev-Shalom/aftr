import React, { useEffect, useRef } from 'react';
import { AppState, ScrollView, View, useWindowDimensions } from 'react-native';
import Animated, {
  FadeOut,
  LinearTransition,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Button, Card, Screen, T, haptic } from '../../src/components/ui';
import { PortalBurst } from '../../src/components/Portal';
import { SystemMessage } from '../../src/components/SystemMessage';
import { StreakLadder } from '../../src/components/StreakLadder';
import { Bar } from '../../src/components/XpBar';
import { levelFromXp, rankForLevel } from '../../src/engine/levels';
import { Quest } from '../../src/engine/quests';
import { msg } from '../../src/engine/messages';
import { EASE_BURST, EASE_OUT, SPRING, rise } from '../../src/lib/motion';
import { flags } from '../../src/lib/flags';
import { activeStreak, doneToday, usePlayer } from '../../src/store/player';
import { useTheme } from '../../src/theme/ThemeProvider';

function QuestCard({ q, onDone, delay }: { q: Quest; onDone: () => void; delay: number }) {
  const { c, accent, accentSoft } = useTheme();
  const main = q.kind === 'main';
  const done = useSharedValue(q.done ? 1 : 0);
  const pop = useSharedValue(1);
  const prev = useRef(q.done);
  useEffect(() => {
    done.value = withTiming(q.done ? 1 : 0, { duration: 380, easing: EASE_OUT });
    if (q.done && !prev.current) pop.value = withSequence(withSpring(1.025, SPRING.snappy), withSpring(1, SPRING.gentle));
    prev.current = q.done;
  }, [q.done, done, pop]);
  const box = useAnimatedStyle(() => ({
    borderColor: interpolateColor(done.value, [0, 1], [c.border, accent]),
    backgroundColor: interpolateColor(done.value, [0, 1], [c.surface1, accentSoft]),
    transform: [{ scale: pop.value }],
  }));
  return (
    <Animated.View entering={rise(delay)} layout={LinearTransition.springify().damping(24).stiffness(180)}>
      <Animated.View style={[{ borderRadius: 10, borderWidth: 1, padding: 16 }, box]}>
        <T v="caption" color={main ? accent : c.textDim}>
          {main ? 'Main quest' : 'Side quest'}
        </T>
        <T v={main ? 'headline' : 'body'} style={{ marginTop: 4 }}>
          {q.title}
        </T>
        <T v="caption" style={{ marginTop: 4 }}>
          {q.detail}
        </T>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 }}>
          <T v="caption" color={q.done ? accent : c.textDim}>
            {q.done ? `Done. +${q.xp} XP earned` : `Reward: +${q.xp} XP`}
          </T>
          {!q.done ? (
            <Animated.View exiting={FadeOut.duration(140)}>
              <Button
                label="Mark as done"
                onPress={() => {
                  haptic('success');
                  onDone();
                }}
                style={{ minHeight: 40, borderRadius: 8 }}
              />
            </Animated.View>
          ) : null}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

export default function Today() {
  const { c, accent, f } = useTheme();
  const { width: W, height: H } = useWindowDimensions();
  const xp = usePlayer((s) => s.xp);
  const streak = usePlayer((s) => s.streak);
  const quests = usePlayer((s) => s.quests);
  const message = usePlayer((s) => s.message);
  const complete = usePlayer((s) => s.completeQuest);
  const burst = useSharedValue(0);

  useEffect(() => {
    usePlayer.getState().ensureQuests();
    if (flags.enterBurst) {
      flags.enterBurst = false;
      burst.value = withDelay(120, withTiming(1, { duration: 1300, easing: EASE_BURST }));
    }
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active') usePlayer.getState().ensureQuests();
    });
    return () => sub.remove();
  }, [burst]);

  const { level, into, need } = levelFromXp(xp);
  const rank = rankForLevel(level);
  const items = quests?.items ?? [];
  const ordered = [...items.filter((q) => q.kind === 'main'), ...items.filter((q) => q.kind === 'side')];

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }} showsVerticalScrollIndicator={false}>
        <Animated.View entering={rise(60)} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 52, height: 52, borderRadius: 10, borderWidth: 1, borderColor: accent, alignItems: 'center', justifyContent: 'center' }}>
              <T v="title" color={accent} style={{ fontFamily: f.heading }}>
                {rank}
              </T>
            </View>
            <View>
              <T v="headline">Level {level}</T>
              <T v="caption">
                {into} of {need} XP
              </T>
            </View>
          </View>
          <T v="headline" color={activeStreak(streak) > 0 ? accent : c.textFaint}>
            Day {activeStreak(streak)}
          </T>
        </Animated.View>

        <Animated.View entering={rise(120)}>
          <Bar value={into} max={need} delay={300} />
        </Animated.View>

        <Animated.View entering={rise(180)}>
          <SystemMessage text={message ?? msg.today} />
        </Animated.View>

        <Animated.View entering={rise(240)}>
          <Card>
            <T v="caption" style={{ marginBottom: 12 }}>
              Your streak
            </T>
            <StreakLadder current={activeStreak(streak)} doneToday={doneToday(streak)} />
          </Card>
        </Animated.View>

        {ordered.map((q, i) => (
          <QuestCard key={q.id} q={q} delay={320 + i * 80} onDone={() => complete(q.id)} />
        ))}
      </ScrollView>
      <PortalBurst progress={burst} cx={W / 2} cy={H * 0.4} maxR={Math.hypot(W, H) * 0.7} />
    </Screen>
  );
}
