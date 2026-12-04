export type ThemeId = 'ice' | 'mono' | 'violet' | 'ember' | 'lime' | 'crimson';

export interface ThemeDef {
  id: ThemeId;
  name: string;
  accent: string;
  onAccent: string;
  headingBold: string;
  headingSemi: string;
  pro: boolean;
}

export const BASE = {
  bg: '#000000',
  surface1: '#0A0A0A',
  surface2: '#121212',
  border: '#1F1F1F',
  text: '#F5F5F5',
  textDim: '#8A8A8A',
  textFaint: '#4A4A4A',
  danger: '#FF4D5E',
};

export const FONT_BODY = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};

export const THEMES: Record<ThemeId, ThemeDef> = {
  ice: { id: 'ice', name: 'Ice', accent: '#5CC8FF', onAccent: '#001018', headingBold: 'ChakraPetch_700Bold', headingSemi: 'ChakraPetch_600SemiBold', pro: false },
  mono: { id: 'mono', name: 'Mono', accent: '#FFFFFF', onAccent: '#000000', headingBold: 'Michroma_400Regular', headingSemi: 'Michroma_400Regular', pro: false },
  violet: { id: 'violet', name: 'Violet', accent: '#9B6BFF', onAccent: '#0E0620', headingBold: 'Rajdhani_700Bold', headingSemi: 'Rajdhani_600SemiBold', pro: true },
  ember: { id: 'ember', name: 'Ember', accent: '#FF9F1C', onAccent: '#1A0E00', headingBold: 'BarlowCondensed_700Bold', headingSemi: 'BarlowCondensed_600SemiBold', pro: true },
  lime: { id: 'lime', name: 'Lime', accent: '#B6FF3B', onAccent: '#0A1400', headingBold: 'SpaceGrotesk_700Bold', headingSemi: 'SpaceGrotesk_500Medium', pro: true },
  crimson: { id: 'crimson', name: 'Crimson', accent: '#FF4D5E', onAccent: '#1A0003', headingBold: 'ChakraPetch_700Bold', headingSemi: 'ChakraPetch_600SemiBold', pro: true },
};

export const THEME_ORDER: ThemeId[] = ['ice', 'mono', 'violet', 'ember', 'lime', 'crimson'];
