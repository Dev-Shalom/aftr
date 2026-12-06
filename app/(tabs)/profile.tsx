import React from 'react';
import { Alert, ScrollView, Switch, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { tabRise } from '../../src/lib/motion';
import { useRouter } from 'expo-router';
import { Button, Card, OptionCard, Screen, T } from '../../src/components/ui';
import { DISCIPLINES } from '../../src/data/onboarding';
import { levelFromXp } from '../../src/engine/levels';
import { usePlayer } from '../../src/store/player';
import { useSettings } from '../../src/store/settings';
import { useTheme } from '../../src/theme/ThemeProvider';
import { THEMES, THEME_ORDER } from '../../src/theme/themes';

export default function Profile() {
  const router = useRouter();
  const { c, accent } = useTheme();
  const { themeId, setTheme, sound, setSound, haptics, setHaptics, isPro } = useSettings();
  const age = usePlayer((s) => s.age);
  const disciplines = usePlayer((s) => s.disciplines);
  const xp = usePlayer((s) => s.xp);

  const names = disciplines.map((d) => DISCIPLINES.find((x) => x.id === d)?.name).filter(Boolean).join(', ');

  const choose = (id: (typeof THEME_ORDER)[number]) => {
    if (THEMES[id].pro && !isPro && !__DEV__) {
      Alert.alert('Pro theme', 'This theme is part of AFTR Pro, which is coming soon.');
      return;
    }
    setTheme(id);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <T v="title">Profile</T>
        <Card>
          <T v="headline">Level {levelFromXp(xp).level}</T>
          <T v="caption" style={{ marginTop: 4 }}>
            Age {age}
          </T>
          <T v="caption">{names || 'No training types selected'}</T>
        </Card>

        <T v="headline">Theme</T>
        {__DEV__ ? <T v="caption">Pro themes are unlocked while you test.</T> : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {THEME_ORDER.map((id) => {
            const t = THEMES[id];
            const on = id === themeId;
            return (
              <Animated.View key={id} entering={tabRise(40 + THEME_ORDER.indexOf(id) * 35)} style={{ width: '48%' }}>
                <OptionCard on={on} onPress={() => choose(id)}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <View style={{ width: 18, height: 18, borderRadius: 999, backgroundColor: t.accent }} />
                    <T v="body" style={{ fontFamily: t.headingBold }}>
                      {t.name}
                    </T>
                  </View>
                  <T v="caption" style={{ marginTop: 6 }}>
                    {t.pro && !isPro ? 'Pro' : 'Free'}
                  </T>
                </OptionCard>
              </Animated.View>
            );
          })}
        </View>

        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <T v="body">Sound</T>
            <Switch value={sound} onValueChange={setSound} trackColor={{ true: accent, false: c.border }} />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <T v="body">Haptics</T>
            <Switch value={haptics} onValueChange={setHaptics} trackColor={{ true: accent, false: c.border }} />
          </View>
        </Card>

        <Button
          label="Reset all data"
          variant="ghost"
          onPress={() =>
            Alert.alert('Reset all data?', 'This clears your level, streak and quests and restarts onboarding.', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Reset',
                style: 'destructive',
                onPress: () => {
                  usePlayer.getState().reset();
                  router.replace('/');
                },
              },
            ])
          }
        />
      </ScrollView>
    </Screen>
  );
}
