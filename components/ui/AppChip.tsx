import React from 'react';
import { TouchableOpacity, ViewStyle, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme';
import { AppText } from './AppText';

export interface AppChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: React.ReactNode;
  style?: ViewStyle;
}

export const AppChip: React.FC<AppChipProps> = ({
  label,
  selected = false,
  onPress,
  icon,
  style,
}) => {
  const { colors, spacing, radius } = useTheme();

  const handlePress = () => {
    try {
      Haptics.selectionAsync();
    } catch {
      // Fallback for non-supported platforms
    }
    if (onPress) onPress();
  };

  const chipStyle: ViewStyle = {
    backgroundColor: selected ? colors.chipSelectedBg : colors.chipBg,
    borderRadius: radius.full,
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: selected ? colors.chipSelectedBg : colors.border,
    borderWidth: 1,
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={handlePress}
      style={[styles.chip, chipStyle, style]}
    >
      {icon && <React.Fragment>{icon}</React.Fragment>}
      <AppText
        variant="sm"
        weight={selected ? 'semibold' : 'medium'}
        customColor={selected ? colors.chipSelectedText : colors.textSecondary}
        style={icon ? { marginLeft: spacing.xs } : undefined}
      >
        {label}
      </AppText>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    cursor: 'pointer' as any,
  },
});
