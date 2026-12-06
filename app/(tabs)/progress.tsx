import React from 'react';
import { ScrollView, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { tabRise } from '../../src/lib/motion';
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
  const { level, into, need } = levelFromXp(xp);
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <Animated.View entering={tabRise(0)}>
          <T v="title">Progress</T>
        </Animated.View>
        <Animated.View entering={tabRise(50)}>
        <Card>
          <View style={{ flexDirection: 'row' }}>
            <Stat label="Rank" value={rankForLevel(level)} />
            <Stat label="Level" value={String(level)} />
            <Stat label="Next level in" value={`${need - into} XP`} />
          </View>
        </Card>
        </Animated.View>
        <Animated.View entering={tabRise(100)}>
        <Card>
          <T v="headline" style={{ marginBottom: 14 }}>
            Your stats
          </T>
          {ATTRS.map((a, i) => (
            <AttributeBar key={a} name={ATTR_NAMES[a]} value={attributes[a]} delay={160 + i * 90} />
          ))}
        </Card>
        </Animated.View>
        <Animated.View entering={tabRise(150)}>
        <Card>
          <View style={{ flexDirection: 'row' }}>
            <Stat label="Current streak" value={`${activeStreak(streak)} days`} />
            <Stat label="Best streak" value={`${streak.best} days`} />
          </View>
        </Card>
        </Animated.View>
        <T v="caption" color={accent}>
          Stats rise as you complete quests and fall if you stop training for several days.
        </T>
      </ScrollView>
    </Screen>
  );
}
