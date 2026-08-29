import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  ViewStyle,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { AppText } from './AppText';
import { AppInput } from './AppInput';
import { WORLD_COUNTRIES, CountryInfo } from '../../utils/countryData';

export interface CountryPickerDropdownProps {
  label?: string;
  selectedCountry: CountryInfo;
  onSelectCountry: (country: CountryInfo) => void;
  containerStyle?: ViewStyle;
  error?: string;
}

export const CountryPickerDropdown: React.FC<CountryPickerDropdownProps> = ({
  label = 'Country Code',
  selectedCountry,
  onSelectCountry,
  containerStyle,
  error,
}) => {
  const { colors, spacing, radius, typography } = useTheme();
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCountries = WORLD_COUNTRIES.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.code.includes(searchQuery) ||
      c.iso.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const inputContainerStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceElevated,
    borderColor: error ? colors.danger : colors.border,
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    height: 48,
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

      {/* Trigger Button Matching AppInput */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => setModalVisible(true)}
        style={inputContainerStyle}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          <AppText variant="md" style={{ marginRight: spacing.xs }}>
            {selectedCountry.flag}
          </AppText>
          <AppText variant="md" weight="medium">
            {selectedCountry.code} ({selectedCountry.name})
          </AppText>
        </View>
        <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
      </TouchableOpacity>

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

      {/* Native Modal Sheet */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setModalVisible(false)}
      >
        <SafeAreaView style={[styles.modalSafeArea, { backgroundColor: colors.bg }]}>
          {/* Header */}
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <AppText variant="lg" weight="bold">
              Select Country
            </AppText>
            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Search Input */}
          <View style={{ paddingHorizontal: spacing.md, paddingTop: spacing.md }}>
            <AppInput
              placeholder="Search country or code..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              leftIcon={<Ionicons name="search-outline" size={18} color={colors.textMuted} />}
            />
          </View>

          {/* Country List */}
          <FlatList
            data={filteredCountries}
            keyExtractor={(item) => item.iso + item.code}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingHorizontal: spacing.md, paddingBottom: 40 }}
            renderItem={({ item }) => {
              const isSelected = item.iso === selectedCountry.iso;
              return (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => {
                    onSelectCountry(item);
                    setModalVisible(false);
                    setSearchQuery('');
                  }}
                  style={[
                    styles.countryItemRow,
                    {
                      backgroundColor: isSelected ? colors.brandLight : colors.surfaceElevated,
                      borderColor: isSelected ? colors.brandPrimary : colors.border,
                    },
                  ]}
                >
                  <AppText variant="lg" style={{ marginRight: 12 }}>
                    {item.flag}
                  </AppText>
                  <View style={{ flex: 1 }}>
                    <AppText variant="md" weight={isSelected ? 'bold' : 'regular'}>
                      {item.name}
                    </AppText>
                    <AppText variant="xs" color="secondary">
                      {item.iso}
                    </AppText>
                  </View>
                  <AppText
                    variant="md"
                    weight="bold"
                    customColor={isSelected ? colors.brandPrimary : colors.textPrimary}
                  >
                    {item.code}
                  </AppText>
                  {isSelected && (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={colors.brandPrimary}
                      style={{ marginLeft: 8 }}
                    />
                  )}
                </TouchableOpacity>
              );
            }}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  modalSafeArea: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  closeBtn: {
    padding: 4,
  },
  countryItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 8,
  },
});
