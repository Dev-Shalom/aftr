import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ThemeId } from '../theme/themes';

interface SettingsState {
  themeId: ThemeId;
  sound: boolean;
  haptics: boolean;
  isPro: boolean;
  setTheme: (id: ThemeId) => void;
  setSound: (v: boolean) => void;
  setHaptics: (v: boolean) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      themeId: 'ice',
      sound: true,
      haptics: true,
      isPro: false,
      setTheme: (themeId) => set({ themeId }),
      setSound: (sound) => set({ sound }),
      setHaptics: (haptics) => set({ haptics }),
    }),
    { name: 'aftr-settings', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
