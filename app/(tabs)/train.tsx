import React from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { tabRise } from '../../src/lib/motion';
import { Chevron } from '../../src/components/Logo';
import { Screen, T } from '../../src/components/ui';
import { useTheme } from '../../src/theme/ThemeProvider';

export default function Train() {
  const { accent, c } = useTheme();
  return (
    <Screen>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 }}>
        <Animated.View entering={tabRise(0)}>
          <Chevron size={48} color={accent} />
        </Animated.View>
        <Animated.View entering={tabRise(60)}>
          <T v="headline">Workout logger is coming next</T>
        </Animated.View>
        <Animated.View entering={tabRise(120)}>
          <T v="body" color={c.textDim} style={{ textAlign: 'center' }}>
            For now, finish your quest and tap Mark as done on the Today tab.
          </T>
        </Animated.View>
      </View>
    </Screen>
  );
}
