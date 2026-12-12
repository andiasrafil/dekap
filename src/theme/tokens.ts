export const STORYBOOK_ART = {
  morning: require('../../assets/storybook/storybook-morning-bg.jpg'),
  sunset: require('../../assets/storybook/storybook-sunset-bg.jpg'),
  night: require('../../assets/storybook/storybook-night-bg.jpg'),
  pregnancy: require('../../assets/storybook/storybook-pregnancy-bg.jpg'),
} as const;

export const FONTS = {
  display: 'PlayfairDisplay_700Bold',
  heading: 'Poppins_700Bold',
  headingSemi: 'Poppins_600SemiBold',
  body: 'NunitoSans_400Regular',
  bodySemi: 'NunitoSans_600SemiBold',
  bodyBold: 'NunitoSans_700Bold',
} as const;

export const DAY_THEME = {
  isNight: false,
  canvas: '#FAF5EC',
  surface: '#FFFDF8',
  card: '#FFFFFF',
  soft: '#F2EAE0',
  border: '#EFE7DA',
  primary: '#4E7861',
  primarySoft: '#E3EFE8',
  primaryText: '#355E4B',
  warm: '#D97757',
  warmSoft: '#FBE4D4',
  sun: '#F2C14E',
  sunSoft: '#FBF0D9',
  plum: '#7A6694',
  plumSoft: '#EFE6F5',
  text: '#2D231E',
  textMuted: '#7A6E65',
  tabInactive: '#A89E93',
  onPrimary: '#FFFDF8',
} as const;

export const NIGHT_THEME = {
  isNight: true,
  canvas: '#151929',
  surface: '#151929',
  card: '#1D2338',
  soft: '#222940',
  border: '#262E47',
  primary: '#E8B87D',
  primarySoft: '#222940',
  primaryText: '#F5D69E',
  warm: '#E8B87D',
  warmSoft: '#2A324D',
  sun: '#F5D69E',
  sunSoft: '#262E47',
  plum: '#9D8EC4',
  plumSoft: '#24223B',
  text: '#F7F1E5',
  textMuted: '#A9B3CE',
  tabInactive: '#6F7896',
  onPrimary: '#141826',
} as const;

export type AppTheme = typeof DAY_THEME | typeof NIGHT_THEME;
