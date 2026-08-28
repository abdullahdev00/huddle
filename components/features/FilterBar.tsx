import React from 'react';
import { ScrollView, StyleSheet, ViewStyle } from 'react-native';
import { CATEGORIES } from '../../config/categories';
import { CategoryId } from '../../types/event';
import { AppChip } from '../ui/AppChip';
import { useTheme } from '../../theme';

export interface FilterBarProps {
  selectedCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  style?: ViewStyle;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  selectedCategory,
  onSelectCategory,
  style,
}) => {
  const { spacing } = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[
        styles.scrollContainer,
        { paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
      ]}
      style={style}
    >
      {CATEGORIES.map((cat) => (
        <AppChip
          key={cat.id}
          label={cat.label}
          selected={selectedCategory === cat.id}
          onPress={() => onSelectCategory(cat.id)}
          style={{ marginRight: spacing.sm }}
        />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
