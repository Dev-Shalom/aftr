import React from 'react';
import { View } from 'react-native';
import { Chevron } from '../../src/components/Logo';
import { Screen, T } from '../../src/components/ui';
import { useTheme } from '../../src/theme/ThemeProvider';

export default function Train() {
  const { accent, c } = useTheme();
  return (
    <Screen>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 }}>
        <Chevron size={48} color={accent} />
        <T v="headline">Workout logger is coming next</T>
        <T v="body" color={c.textDim} style={{ textAlign: 'center' }}>
          For now, finish your quest and tap Mark as done on the Today tab.
        </T>
      </View>
    </Screen>
  );
}
