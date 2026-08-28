import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { AppText } from './AppText';
import { AppButton } from './AppButton';

export interface AppDateTimePickerProps {
  label: string;
  value: string; // "YYYY-MM-DD" or "HH:MM"
  type?: 'date' | 'time';
  onChange: (val: string) => void;
}

export const AppDateTimePicker: React.FC<AppDateTimePickerProps> = ({
  label,
  value,
  type = 'date',
  onChange,
}) => {
  const { colors, spacing, radius } = useTheme();
  const [showModal, setShowModal] = useState(false);

  // Calendar State for Date Picker
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth()); // 0-11

  // Time State for Time Picker
  const [selectedHour, setSelectedHour] = useState('09');
  const [selectedMinute, setSelectedMinute] = useState('00');

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handleOpenPicker = () => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      // Try Web HTML5 native showPicker if available
      try {
        const inputId = `picker-${label.replace(/\s+/g, '-')}`;
        const elem = document.getElementById(inputId) as HTMLInputElement;
        if (elem && typeof elem.showPicker === 'function') {
          elem.showPicker();
          return;
        }
      } catch {
        // Fallback to interactive modal
      }
    }
    setShowModal(true);
  };

  const handleSelectDay = (day: number) => {
    const m = (viewMonth + 1).toString().padStart(2, '0');
    const d = day.toString().padStart(2, '0');
    const formatted = `${viewYear}-${m}-${d}`;
    onChange(formatted);
    setShowModal(false);
  };

  const handleConfirmTime = () => {
    const formatted = `${selectedHour}:${selectedMinute}`;
    onChange(formatted);
    setShowModal(false);
  };

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay(); // 0 = Sun

  return (
    <View style={{ marginBottom: spacing.md, flex: 1 }}>
      <AppText variant="sm" weight="medium" color="secondary" style={{ marginBottom: spacing.xs }}>
        {label}
      </AppText>

      {/* Hidden Web Native Picker fallback for HTML5 desktop */}
      {Platform.OS === 'web' && (
        <input
          id={`picker-${label.replace(/\s+/g, '-')}`}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
        />
      )}

      {/* Clickable Trigger Box */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={handleOpenPicker}
        style={[
          styles.triggerBox,
          {
            backgroundColor: colors.surfaceElevated,
            borderColor: colors.border,
            borderRadius: radius.full,
            paddingHorizontal: spacing.md,
          },
        ]}
      >
        <Ionicons
          name={type === 'date' ? 'calendar-outline' : 'time-outline'}
          size={18}
          color={colors.accent}
          style={{ marginRight: spacing.xs }}
        />
        <AppText variant="md" color={value ? 'primary' : 'muted'} style={{ flex: 1 }}>
          {value || (type === 'date' ? 'YYYY-MM-DD' : 'HH:MM')}
        </AppText>
        <Ionicons name="chevron-down" size={16} color={colors.textMuted} />
      </TouchableOpacity>

      {/* Interactive Modal Calendar / Time Picker */}
      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setShowModal(false)}
          style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={[
              styles.modalCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
                padding: spacing.md,
              },
            ]}
          >
            {type === 'date' ? (
              // CALENDAR DATE PICKER GRID
              <View>
                {/* Month/Year Header */}
                <View style={styles.calendarHeader}>
                  <TouchableOpacity
                    onPress={() => {
                      if (viewMonth === 0) {
                        setViewMonth(11);
                        setViewYear(viewYear - 1);
                      } else {
                        setViewMonth(viewMonth - 1);
                      }
                    }}
                    style={styles.navArrow}
                  >
                    <Ionicons name="chevron-back" size={20} color={colors.textPrimary} />
                  </TouchableOpacity>

                  <AppText variant="md" weight="bold" color="primary">
                    {monthNames[viewMonth]} {viewYear}
                  </AppText>

                  <TouchableOpacity
                    onPress={() => {
                      if (viewMonth === 11) {
                        setViewMonth(0);
                        setViewYear(viewYear + 1);
                      } else {
                        setViewMonth(viewMonth + 1);
                      }
                    }}
                    style={styles.navArrow}
                  >
                    <Ionicons name="chevron-forward" size={20} color={colors.textPrimary} />
                  </TouchableOpacity>
                </View>

                {/* Day Names Header Row */}
                <View style={styles.dayNamesRow}>
                  {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((dayName) => (
                    <AppText
                      key={dayName}
                      variant="xs"
                      weight="bold"
                      color="secondary"
                      align="center"
                      style={{ flex: 1 }}
                    >
                      {dayName}
                    </AppText>
                  ))}
                </View>

                {/* Day Grid */}
                <View style={styles.daysGrid}>
                  {/* Empty lead slots */}
                  {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                    <View key={`empty-${i}`} style={styles.dayCell} />
                  ))}

                  {/* Days 1..N */}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const dayNum = i + 1;
                    const formattedDay = `${viewYear}-${(viewMonth + 1)
                      .toString()
                      .padStart(2, '0')}-${dayNum.toString().padStart(2, '0')}`;
                    const isSelected = value === formattedDay;

                    return (
                      <TouchableOpacity
                        key={dayNum}
                        activeOpacity={0.8}
                        onPress={() => handleSelectDay(dayNum)}
                        style={[
                          styles.dayCell,
                          {
                            backgroundColor: isSelected
                              ? colors.accent
                              : colors.surfaceElevated,
                            borderRadius: radius.sm,
                          },
                        ]}
                      >
                        <AppText
                          variant="xs"
                          weight={isSelected ? 'bold' : 'medium'}
                          customColor={isSelected ? '#FFFFFF' : colors.textPrimary}
                          align="center"
                        >
                          {dayNum}
                        </AppText>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <AppButton
                  title="Cancel"
                  variant="outline"
                  size="sm"
                  onPress={() => setShowModal(false)}
                  style={{ marginTop: spacing.md }}
                />
              </View>
            ) : (
              // TIME PICKER SELECTOR
              <View>
                <AppText variant="md" weight="bold" color="primary" align="center" style={{ marginBottom: spacing.md }}>
                  Select Time
                </AppText>

                <View style={{ flexDirection: 'row', gap: 16, height: 160 }}>
                  {/* Hours Column */}
                  <View style={{ flex: 1 }}>
                    <AppText variant="xs" weight="bold" color="secondary" align="center" style={{ marginBottom: 4 }}>
                      Hour
                    </AppText>
                    <ScrollView showsVerticalScrollIndicator={false}>
                      {Array.from({ length: 24 }).map((_, i) => {
                        const hStr = i.toString().padStart(2, '0');
                        const isSelected = selectedHour === hStr;
                        return (
                          <TouchableOpacity
                            key={hStr}
                            onPress={() => setSelectedHour(hStr)}
                            style={[
                              styles.timeItem,
                              {
                                backgroundColor: isSelected ? colors.accent : colors.surfaceElevated,
                                borderRadius: radius.sm,
                              },
                            ]}
                          >
                            <AppText
                              variant="sm"
                              weight={isSelected ? 'bold' : 'medium'}
                              customColor={isSelected ? '#FFFFFF' : colors.textPrimary}
                              align="center"
                            >
                              {hStr}
                            </AppText>
                          </TouchableOpacity>
                        );
                      })}
                    </ScrollView>
                  </View>

                  {/* Minutes Column */}
                  <View style={{ flex: 1 }}>
                    <AppText variant="xs" weight="bold" color="secondary" align="center" style={{ marginBottom: 4 }}>
                      Minute
                    </AppText>
                    <ScrollView showsVerticalScrollIndicator={false}>
                      {['00', '15', '30', '45'].map((mStr) => {
                        const isSelected = selectedMinute === mStr;
                        return (
                          <TouchableOpacity
                            key={mStr}
                            onPress={() => setSelectedMinute(mStr)}
                            style={[
                              styles.timeItem,
                              {
                                backgroundColor: isSelected ? colors.accent : colors.surfaceElevated,
                                borderRadius: radius.sm,
                              },
                            ]}
                          >
                            <AppText
                              variant="sm"
                              weight={isSelected ? 'bold' : 'medium'}
                              customColor={isSelected ? '#FFFFFF' : colors.textPrimary}
                              align="center"
                            >
                              {mStr}
                            </AppText>
                          </TouchableOpacity>
                        );
                      })}
                    </ScrollView>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', gap: 10, marginTop: spacing.md }}>
                  <AppButton
                    title="Cancel"
                    variant="outline"
                    size="sm"
                    onPress={() => setShowModal(false)}
                    style={{ flex: 1 }}
                  />
                  <AppButton
                    title="Confirm Time"
                    variant="primary"
                    size="sm"
                    onPress={handleConfirmTime}
                    style={{ flex: 1 }}
                  />
                </View>
              </View>
            )}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  triggerBox: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  modalOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 340,
    borderWidth: 1,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  navArrow: {
    padding: 6,
  },
  dayNamesRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  dayCell: {
    width: '13%',
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeItem: {
    paddingVertical: 10,
    marginBottom: 4,
  },
});
