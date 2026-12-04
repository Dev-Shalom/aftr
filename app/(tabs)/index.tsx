import React, { useEffect } from 'react';
import { AppState, ScrollView, View } from 'react-native';
import { Button, Card, Screen, T, haptic } from '../../src/components/ui';
import { SystemMessage } from '../../src/components/SystemMessage';
import { StreakLadder } from '../../src/components/StreakLadder';
import { Bar } from '../../src/components/XpBar';
import { levelFromXp, rankForLevel } from '../../src/engine/levels';
import { Quest } from '../../src/engine/quests';
import { msg } from '../../src/engine/messages';
import { activeStreak, doneToday, usePlayer } from '../../src/store/player';
import { useTheme } from '../../src/theme/ThemeProvider';

function QuestCard({ q, onDone }: { q: Quest; onDone: () => void }) {
  const { c, accent } = useTheme();
  const main = q.kind === 'main';
  return (
    <Card active={q.done} style={{ opacity: q.done ? 0.7 : 1 }}>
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
          <Button
            label="Mark as done"
            onPress={() => {
              haptic('success');
              onDone();
            }}
            style={{ minHeight: 40, paddingHorizontal: 14, borderRadius: 8 }}
          />
        ) : null}
      </View>
    </Card>
  );
}

export default function Today() {
  const { c, accent, f } = useTheme();
  const xp = usePlayer((s) => s.xp);
  const streak = usePlayer((s) => s.streak);
  const quests = usePlayer((s) => s.quests);
  const message = usePlayer((s) => s.message);
  const complete = usePlayer((s) => s.completeQuest);

  useEffect(() => {
    usePlayer.getState().ensureQuests();
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active') usePlayer.getState().ensureQuests();
    });
    return () => sub.remove();
  }, []);

  const { level, into, need } = levelFromXp(xp);
  const rank = rankForLevel(level);
  const items = quests?.items ?? [];
  const main = items.filter((q) => q.kind === 'main');
  const side = items.filter((q) => q.kind === 'side');

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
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
        </View>

        <Bar value={into} max={need} />

        <SystemMessage text={message ?? msg.today} />

        <Card>
          <T v="caption" style={{ marginBottom: 12 }}>
            Your streak
          </T>
          <StreakLadder current={activeStreak(streak)} doneToday={doneToday(streak)} />
        </Card>

        {main.map((q) => (
          <QuestCard key={q.id} q={q} onDone={() => complete(q.id)} />
        ))}
        {side.map((q) => (
          <QuestCard key={q.id} q={q} onDone={() => complete(q.id)} />
        ))}
      </ScrollView>
    </Screen>
  );
}
