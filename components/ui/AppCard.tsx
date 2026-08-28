import React from 'react';
import {
  View,
  TouchableOpacity,
  ViewStyle,
  StyleProp,
  StyleSheet,
  ViewProps,
} from 'react-native';
import { useTheme } from '../../theme';

export interface AppCardProps extends ViewProps {
  elevated?: boolean;
  onPress?: () => void;
  noPadding?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const AppCard: React.FC<AppCardProps> = ({
  children,
  elevated = false,
  onPress,
  noPadding = false,
  style,
  ...props
}) => {
  const { colors, spacing, radius, isDark } = useTheme();

  const cardStyle: ViewStyle = {
    backgroundColor: elevated ? colors.surfaceElevated : colors.cardBg,
    borderRadius: radius.lg,
    borderColor: colors.border,
    borderWidth: 1,
    padding: noPadding ? 0 : spacing.md,
    // Subtle shadow for elevated cards in light mode
    shadowColor: isDark ? '#000000' : '#111827',
    shadowOffset: { width: 0, height: elevated ? 4 : 2 },
    shadowOpacity: isDark ? 0.3 : 0.06,
    shadowRadius: elevated ? 8 : 4,
    elevation: elevated ? 3 : 1,
  };

  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onPress}
        style={[styles.interactive, cardStyle, style]}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[cardStyle, style]} {...props}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  interactive: {
    cursor: 'pointer' as any,
  },
});
