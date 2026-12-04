import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { T } from './ui';

/** Short plain-language message that types itself in. Tap to show it all at once. */
export function SystemMessage({ text }: { text: string }) {
  const { c, accent, tint } = useTheme();
  const [n, setN] = useState(0);

  useEffect(() => {
    setN(0);
    const id = setInterval(() => {
      setN((x) => {
        if (x >= text.length) {
          clearInterval(id);
          return x;
        }
        return x + 1;
      });
    }, 18);
    return () => clearInterval(id);
  }, [text]);

  return (
    <Pressable onPress={() => setN(text.length)}>
      <View style={{ borderLeftWidth: 2, borderLeftColor: accent, backgroundColor: tint(0.08), paddingVertical: 12, paddingHorizontal: 14, borderRadius: 6 }}>
        <T v="caption" color={accent} style={{ marginBottom: 4 }}>
          System
        </T>
        <T v="body" style={{ color: c.text, minHeight: 24 }}>
          {text.slice(0, n)}
        </T>
      </View>
    </Pressable>
  );
}
