import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { AppText } from './AppText';
import { AppInput } from './AppInput';

export interface PrerequisitesBuilderProps {
  requirements: string[];
  onChangeRequirements: (reqs: string[]) => void;
}

export const PrerequisitesBuilder: React.FC<PrerequisitesBuilderProps> = ({
  requirements,
  onChangeRequirements,
}) => {
  const { colors, spacing, radius } = useTheme();
  const [newReqText, setNewReqText] = useState('');

  const handleAddRequirement = () => {
    const trimmed = newReqText.trim();
    if (!trimmed) return;
    onChangeRequirements([...requirements, trimmed]);
    setNewReqText('');
  };

  const handleRemoveRequirement = (index: number) => {
    const updated = requirements.filter((_, i) => i !== index);
    onChangeRequirements(updated);
  };

  const isAddDisabled = !newReqText.trim();

  return (
    <View style={{ marginBottom: spacing.md }}>
      <AppText variant="sm" weight="medium" color="secondary" style={{ marginBottom: spacing.xs }}>
        Event Prerequisites / Requirements (Optional)
      </AppText>

      {/* Input Row to Add Item */}
      <View style={styles.inputRow}>
        <View style={{ flex: 1 }}>
          <AppInput
            placeholder="Enter requirement"
            value={newReqText}
            onChangeText={setNewReqText}
            containerStyle={{ marginBottom: 0 }}
          />
        </View>
        <TouchableOpacity
          activeOpacity={0.8}
          disabled={isAddDisabled}
          onPress={handleAddRequirement}
          style={[
            styles.addBtn,
            {
              backgroundColor: isAddDisabled ? colors.border : colors.accent,
              borderRadius: radius.md,
              marginLeft: spacing.xs,
              opacity: isAddDisabled ? 0.5 : 1,
            },
          ]}
        >
          <Ionicons name="add" size={22} color={isAddDisabled ? colors.textMuted : '#FFFFFF'} />
        </TouchableOpacity>
      </View>

      {/* Requirements Bullet List */}
      {requirements.length > 0 && (
        <View style={{ marginTop: spacing.xs }}>
          {requirements.map((req, idx) => (
            <View
              key={idx}
              style={[
                styles.bulletItem,
                {
                  backgroundColor: colors.surfaceElevated,
                  borderColor: colors.border,
                  borderRadius: radius.sm,
                  paddingHorizontal: spacing.sm,
                  paddingVertical: spacing.xs + 2,
                  marginBottom: 6,
                },
              ]}
            >
              <Ionicons name="checkmark-circle" size={16} color={colors.accent} />
              <AppText variant="sm" color="primary" style={{ flex: 1, marginLeft: 8 }}>
                {req}
              </AppText>
              <TouchableOpacity onPress={() => handleRemoveRequirement(idx)}>
                <Ionicons name="close" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addBtn: {
    height: 48,
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bulletItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
});
