import React, { createContext, useContext, useState, useMemo } from 'react';
import { useColorScheme as useDeviceColorScheme } from 'react-native';
import { Theme } from '../types/theme';
import { lightColors } from './colors.light';
import { darkColors } from './colors.dark';
import { spacing, radius, duration } from './tokens';
import { typography } from './typography';

export type ThemeMode = 'system' | 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const deviceColorScheme = useDeviceColorScheme();
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');

  const activeColorScheme = useMemo(() => {
    if (themeMode === 'system') {
      return deviceColorScheme === 'dark' ? 'dark' : 'light';
    }
    return themeMode;
  }, [themeMode, deviceColorScheme]);

  const isDark = activeColorScheme === 'dark';

  const theme: Theme = useMemo(
    () => ({
      isDark,
      colors: isDark ? darkColors : lightColors,
      spacing,
      radius,
      duration,
      typography,
    }),
    [isDark]
  );

  const toggleTheme = () => {
    setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <ThemeContext.Provider value={{ theme, themeMode, setThemeMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): Theme & { themeMode: ThemeMode; setThemeMode: (mode: ThemeMode) => void; toggleTheme: () => void } => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return {
    ...context.theme,
    themeMode: context.themeMode,
    setThemeMode: context.setThemeMode,
    toggleTheme: context.toggleTheme,
  };
};
