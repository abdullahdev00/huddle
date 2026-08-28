export interface ThemeColors {
  bg: string;
  surface: string;
  surfaceElevated: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentLight: string;
  border: string;
  cardBg: string;
  chipBg: string;
  chipSelectedBg: string;
  chipSelectedText: string;
  success: string;
  warning: string;
  danger: string;
  tabBarBg: string;
  tabBarBorder: string;
  overlay: string;
  gradientStart: string;
  gradientEnd: string;
  brandPrimary: string;
  brandLight: string;
}

export interface ThemeSpacing {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
}

export interface ThemeRadius {
  sm: number;
  md: number;
  lg: number;
  xl: number;
  full: number;
}

export interface ThemeDuration {
  fast: number;
  base: number;
  slow: number;
}

export interface ThemeTypography {
  size: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
    hero: number;
  };
  weight: {
    regular: '400';
    medium: '500';
    semibold: '600';
    bold: '700';
  };
}

export interface Theme {
  isDark: boolean;
  colors: ThemeColors;
  spacing: ThemeSpacing;
  radius: ThemeRadius;
  duration: ThemeDuration;
  typography: ThemeTypography;
}
