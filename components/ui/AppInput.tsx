import React from 'react';
import {
  View,
  TextInput,
  TextInputProps,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';

export interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
}

export const AppInput: React.FC<AppInputProps> = ({
  label,
  error,
  leftIcon,
  rightIcon,
  containerStyle,
  style,
  placeholderTextColor,
  ...props
}) => {
  const { colors, spacing, radius, typography } = useTheme();

  const isMultiline = Boolean(props.multiline);

  const inputContainerStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: isMultiline ? 'flex-start' : 'center',
    backgroundColor: colors.surfaceElevated,
    borderColor: error ? colors.danger : colors.border,
    borderWidth: 1,
    borderRadius: isMultiline ? radius.lg : radius.full,
    paddingHorizontal: spacing.md,
    minHeight: isMultiline ? 100 : 48,
    paddingVertical: isMultiline ? spacing.xs : 0,
  };

  const inputStyle: TextStyle = {
    flex: 1,
    color: colors.textPrimary,
    fontSize: typography.size.md,
    fontWeight: typography.weight.regular,
    paddingVertical: isMultiline ? spacing.xs : spacing.xs,
    textAlignVertical: isMultiline ? 'top' : 'center',
  };

  return (
    <View style={[{ marginBottom: spacing.md }, containerStyle]}>
      {label && (
        <AppText
          variant="sm"
          weight="medium"
          color="secondary"
          style={{ marginBottom: spacing.xs }}
        >
          {label}
        </AppText>
      )}

      <View style={inputContainerStyle}>
        {leftIcon && <View style={{ marginRight: spacing.xs }}>{leftIcon}</View>}
        <TextInput
          placeholderTextColor={placeholderTextColor || colors.textMuted}
          style={[inputStyle, style]}
          {...props}
        />
        {rightIcon && <View style={{ marginLeft: spacing.xs }}>{rightIcon}</View>}
      </View>

      {error ? (
        <AppText
          variant="xs"
          color="danger"
          weight="medium"
          style={{ marginTop: spacing.xs }}
        >
          {error}
        </AppText>
      ) : null}
    </View>
  );
};
