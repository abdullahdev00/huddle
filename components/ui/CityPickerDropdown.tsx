import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  ViewStyle,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { AppText } from './AppText';
import { AppInput } from './AppInput';
import { AppButton } from './AppButton';

export const POPULAR_CITIES = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Peshawar',
  'Faisalabad',
  'Multan',
  'Quetta',
  'Sialkot',
  'Gujranwala',
  'Hyderabad',
  'Sukkur',
  'Abbottabad',
  'Bahawalpur',
  'Mardan',
  'Gwadar',
  'Gilgit',
  'Skardu',
];

export interface CityPickerDropdownProps {
  label?: string;
  value: string;
  onChangeCity: (city: string) => void;
  containerStyle?: ViewStyle;
  error?: string;
  placeholder?: string;
}

export const CityPickerDropdown: React.FC<CityPickerDropdownProps> = ({
  label = 'City',
  value,
  onChangeCity,
  containerStyle,
  error,
  placeholder = 'Select city',
}) => {
  const { colors, spacing, radius } = useTheme();
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isOtherSelected, setIsOtherSelected] = useState(false);
  const [customCityText, setCustomCityText] = useState('');

  // Combine standard cities + "Other"
  const allCityOptions = [...POPULAR_CITIES, 'Other'];

  const filteredCities = allCityOptions.filter((c) =>
    c.toLowerCase().includes(searchQuery.toLowerCase())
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

  const handleSelect = (cityName: string) => {
    if (cityName === 'Other') {
      setIsOtherSelected(true);
    } else {
      setIsOtherSelected(false);
      onChangeCity(cityName);
      setModalVisible(false);
      setSearchQuery('');
    }
  };

  const handleConfirmCustomCity = () => {
    const trimmed = customCityText.trim();
    if (trimmed) {
      onChangeCity(trimmed);
      setModalVisible(false);
      setIsOtherSelected(false);
      setSearchQuery('');
      setCustomCityText('');
    }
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
        onPress={() => {
          setModalVisible(true);
          setIsOtherSelected(false);
        }}
        style={inputContainerStyle}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          <Ionicons name="location-outline" size={18} color={colors.brandPrimary} style={{ marginRight: 8 }} />
          <AppText
            variant="md"
            weight={value ? 'medium' : 'regular'}
            color={value ? 'primary' : 'muted'}
          >
            {value || placeholder}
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
        onRequestClose={() => {
          setModalVisible(false);
          setIsOtherSelected(false);
        }}
      >
        <SafeAreaView style={[styles.modalSafeArea, { backgroundColor: colors.bg }]}>
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            {/* Modal Header */}
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <AppText variant="lg" weight="bold">
                {isOtherSelected ? 'Enter Custom City' : 'Select City'}
              </AppText>
              <TouchableOpacity
                onPress={() => {
                  setModalVisible(false);
                  setIsOtherSelected(false);
                }}
                style={styles.closeBtn}
              >
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {isOtherSelected ? (
              /* Custom City Input Mode */
              <View style={{ padding: spacing.md }}>
                <AppText variant="sm" color="secondary" style={{ marginBottom: spacing.md }}>
                  Please enter your city name below:
                </AppText>
                <AppInput
                  placeholder="e.g. Abbottabad, Larkana, Mirpur..."
                  value={customCityText}
                  onChangeText={setCustomCityText}
                  autoFocus
                  leftIcon={<Ionicons name="location" size={18} color={colors.brandPrimary} />}
                />
                <View style={{ flexDirection: 'row', gap: 12, marginTop: spacing.md }}>
                  <AppButton
                    title="Back to List"
                    variant="outline"
                    onPress={() => setIsOtherSelected(false)}
                    style={{ flex: 1 }}
                  />
                  <AppButton
                    title="Done"
                    variant="primary"
                    disabled={!customCityText.trim()}
                    onPress={handleConfirmCustomCity}
                    style={{ flex: 1, backgroundColor: colors.brandPrimary }}
                  />
                </View>
              </View>
            ) : (
              /* Standard City List Mode */
              <>
                {/* Search Bar */}
                <View style={{ paddingHorizontal: spacing.md, paddingTop: spacing.md }}>
                  <AppInput
                    placeholder="Search city name..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    leftIcon={<Ionicons name="search-outline" size={18} color={colors.textMuted} />}
                  />
                </View>

                {/* City List */}
                <FlatList
                  data={filteredCities}
                  keyExtractor={(item) => item}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={{ paddingHorizontal: spacing.md, paddingBottom: 40 }}
                  renderItem={({ item }) => {
                    const isSelected = value === item;
                    const isOther = item === 'Other';
                    return (
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => handleSelect(item)}
                        style={[
                          styles.cityItemRow,
                          {
                            backgroundColor: isSelected
                              ? colors.brandLight
                              : isOther
                              ? colors.surface
                              : colors.surfaceElevated,
                            borderColor: isSelected
                              ? colors.brandPrimary
                              : isOther
                              ? colors.brandPrimary
                              : colors.border,
                          },
                        ]}
                      >
                        <Ionicons
                          name={isOther ? 'create-outline' : 'location-sharp'}
                          size={18}
                          color={isOther ? colors.brandPrimary : isSelected ? colors.brandPrimary : colors.textMuted}
                          style={{ marginRight: 12 }}
                        />
                        <View style={{ flex: 1 }}>
                          <AppText
                            variant="md"
                            weight={isSelected || isOther ? 'bold' : 'regular'}
                            customColor={isOther ? colors.brandPrimary : undefined}
                          >
                            {isOther ? 'Other (Type custom city)' : item}
                          </AppText>
                        </View>
                        {isSelected && (
                          <Ionicons
                            name="checkmark-circle"
                            size={20}
                            color={colors.brandPrimary}
                            style={{ marginLeft: 8 }}
                          />
                        )}
                        {isOther && !isSelected && (
                          <Ionicons name="chevron-forward" size={18} color={colors.brandPrimary} />
                        )}
                      </TouchableOpacity>
                    );
                  }}
                />
              </>
            )}
          </KeyboardAvoidingView>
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
  cityItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 8,
  },
});
