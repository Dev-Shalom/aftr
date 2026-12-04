import React, { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import { Animated } from 'react-native';
import { BASE, FONT_BODY, THEMES, ThemeId } from './themes';
import { useSettings } from '../store/settings';

function make(id: ThemeId) {
  const t = THEMES[id];
  const tint = (a: number) =>
    t.accent + Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, '0');
  return {
    id,
    c: BASE,
    accent: t.accent,
    onAccent: t.onAccent,
    tint,
    f: {
      heading: t.headingBold,
      headingSemi: t.headingSemi,
      body: FONT_BODY.regular,
      bodyMedium: FONT_BODY.medium,
      bodySemi: FONT_BODY.semibold,
      bodyBold: FONT_BODY.bold,
    },
  };
}

export type AppTheme = ReturnType<typeof make>;
const Ctx = createContext<AppTheme>(make('ice'));
export const useTheme = () => useContext(Ctx);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const themeId = useSettings((s) => s.themeId);
  const value = useMemo(() => make(themeId), [themeId]);
  const fade = useRef(new Animated.Value(1)).current;
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    fade.setValue(0.3);
    Animated.timing(fade, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  }, [themeId, fade]);

  return (
    <Ctx.Provider value={value}>
      <Animated.View style={{ flex: 1, backgroundColor: BASE.bg, opacity: fade }}>{children}</Animated.View>
    </Ctx.Provider>
  );
}
