import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';
import { useTheme } from '../../theme';

export interface AppTextProps extends TextProps {
  variant?: 'hero' | 'xxl' | 'xl' | 'lg' | 'md' | 'sm' | 'xs';
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
  color?: 'primary' | 'secondary' | 'muted' | 'accent' | 'success' | 'danger' | 'custom';
  customColor?: string;
  align?: 'auto' | 'left' | 'right' | 'center' | 'justify';
}

export const AppText: React.FC<AppTextProps> = ({
  children,
  variant = 'md',
  weight = 'regular',
  color = 'primary',
  customColor,
  align = 'left',
  style,
  ...props
}) => {
  const { colors, typography } = useTheme();

  const getTextColor = (): string => {
    if (customColor) return customColor;
    switch (color) {
      case 'secondary':
        return colors.textSecondary;
      case 'muted':
        return colors.textMuted;
      case 'accent':
        return colors.accent;
      case 'success':
        return colors.success;
      case 'danger':
        return colors.danger;
      case 'primary':
      default:
        return colors.textPrimary;
    }
  };

  const textStyle: TextStyle = {
    fontSize: typography.size[variant],
    fontWeight: typography.weight[weight],
    color: getTextColor(),
    textAlign: align,
  };

  return (
    <Text style={[textStyle, style]} {...props}>
      {children}
    </Text>
  );
};
