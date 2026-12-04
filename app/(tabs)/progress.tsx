import React from 'react';
import { ScrollView, View } from 'react-native';
import { AttributeBar } from '../../src/components/AttributeBar';
import { Card, Screen, T } from '../../src/components/ui';
import { levelFromXp, rankForLevel } from '../../src/engine/levels';
import { ATTRS, ATTR_NAMES } from '../../src/engine/profile';
import { activeStreak, usePlayer } from '../../src/store/player';
import { useTheme } from '../../src/theme/ThemeProvider';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1 }}>
      <T v="caption">{label}</T>
      <T v="title">{value}</T>
    </View>
  );
}

export default function Progress() {
  const { accent } = useTheme();
  const xp = usePlayer((s) => s.xp);
  const attributes = usePlayer((s) => s.attributes);
  const streak = usePlayer((s) => s.streak);
  const { level } = levelFromXp(xp);
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <T v="title">Progress</T>
        <Card>
          <View style={{ flexDirection: 'row' }}>
            <Stat label="Rank" value={rankForLevel(level)} />
            <Stat label="Level" value={String(level)} />
            <Stat label="Total XP" value={String(xp)} />
          </View>
        </Card>
        <Card>
          <T v="headline" style={{ marginBottom: 14 }}>
            Your stats
          </T>
          {ATTRS.map((a) => (
            <AttributeBar key={a} name={ATTR_NAMES[a]} value={attributes[a]} />
          ))}
        </Card>
        <Card>
          <View style={{ flexDirection: 'row' }}>
            <Stat label="Current streak" value={`${activeStreak(streak)} days`} />
            <Stat label="Best streak" value={`${streak.best} days`} />
          </View>
        </Card>
        <T v="caption" color={accent}>
          Stats rise as you complete quests and fall if you stop training for several days.
        </T>
      </ScrollView>
    </Screen>
  );
}
