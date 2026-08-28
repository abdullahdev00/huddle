import React from 'react';
import {
  TouchableOpacity,
  TouchableOpacityProps,
  ActivityIndicator,
  ViewStyle,
  StyleSheet,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme';
import { AppText } from './AppText';

export interface AppButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const AppButton: React.FC<AppButtonProps> = ({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled,
  onPress,
  style,
  ...props
}) => {
  const { colors, spacing, radius } = useTheme();

  const handlePress = (e: any) => {
    if (disabled || loading) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // Haptics fallback on web/unsupported
    }
    if (onPress) onPress(e);
  };

  const getButtonPadding = () => {
    switch (size) {
      case 'sm':
        return { paddingVertical: spacing.xs, paddingHorizontal: spacing.sm };
      case 'lg':
        return { paddingVertical: spacing.md, paddingHorizontal: spacing.xl };
      case 'md':
      default:
        return { paddingVertical: spacing.sm + 2, paddingHorizontal: spacing.md };
    }
  };

  const getBackgroundColor = (): string => {
    if (disabled) return colors.surfaceElevated;
    switch (variant) {
      case 'secondary':
        return colors.surfaceElevated;
      case 'outline':
      case 'ghost':
        return 'transparent';
      case 'primary':
      default:
        return colors.accent;
    }
  };

  const getBorderColor = (): string => {
    if (variant === 'outline') {
      return disabled ? colors.border : colors.accent;
    }
    return 'transparent';
  };

  const getTextColorVariant = () => {
    if (disabled) return 'muted';
    switch (variant) {
      case 'secondary':
        return 'primary';
      case 'outline':
      case 'ghost':
        return 'accent';
      case 'primary':
      default:
        return 'custom';
    }
  };

  const containerStyle: ViewStyle = {
    backgroundColor: getBackgroundColor(),
    borderColor: getBorderColor(),
    borderWidth: variant === 'outline' ? 1.5 : 0,
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: fullWidth ? '100%' : undefined,
    opacity: disabled ? 0.6 : 1,
    ...getButtonPadding(),
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={handlePress}
      disabled={disabled || loading}
      style={[styles.base, containerStyle, style]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? '#FFFFFF' : colors.accent}
        />
      ) : (
        <>
          {leftIcon && <React.Fragment>{leftIcon}</React.Fragment>}
          <AppText
            variant={size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'md'}
            weight="semibold"
            color={getTextColorVariant() as any}
            customColor={variant === 'primary' && !disabled ? '#FFFFFF' : undefined}
            style={leftIcon ? { marginLeft: spacing.xs } : rightIcon ? { marginRight: spacing.xs } : undefined}
          >
            {title}
          </AppText>
          {rightIcon && <React.Fragment>{rightIcon}</React.Fragment>}
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    cursor: 'pointer' as any,
  },
});
