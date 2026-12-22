export const Colors = {
  bg: '#F6F8F5',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF3EC',
  primary: '#18683C',
  primaryDark: '#104929',
  primaryLight: '#E7F3EC',
  accent: '#D97706',
  accentLight: '#FEF3C7',
  text: '#132219',
  textSecondary: '#4B5D52',
  textMuted: '#78877E',
  border: '#E2E8E1',
  danger: '#B91C1C',
  dangerBg: '#FEF2F2',
  success: '#15803D',
  successBg: '#DCFCE7',
  white: '#FFFFFF',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const Radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const Shadows = {
  card: {
    shadowColor: '#0E2417',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  floating: {
    shadowColor: '#0E2417',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
} as const;
