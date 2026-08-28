import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  StatusBar,
  Platform,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { useAuth } from '../../hooks/useAuth';
import { AppText, AppCard, AppButton, AppChip } from '../../components/ui';
import { EventCard } from '../../components/features/EventCard';
import { eventsRepository } from '../../data/eventsRepository';
import { EventItem } from '../../types/event';

export default function ProfileScreen() {
  const { colors, spacing, radius, themeMode, setThemeMode } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top || 0, Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 47);

  const [activeTab, setActiveTab] = useState<'attending' | 'hosted' | 'saved'>('attending');
  const [allEvents, setAllEvents] = useState<EventItem[]>([]);

  useEffect(() => {
    fetchProfileEvents();
  }, []);

  const fetchProfileEvents = async () => {
    try {
      const data = await eventsRepository.getEvents();
      setAllEvents(data);
    } catch (err) {
      console.error('Failed to load profile events:', err);
    }
  };

  // Filter events based on active tab
  const attendingEvents = allEvents.slice(0, 2);
  const hostedEvents = allEvents.slice(2, 4);
  const savedEvents = allEvents.slice(4, 6);

  const currentTabEvents =
    activeTab === 'attending'
      ? attendingEvents
      : activeTab === 'hosted'
      ? hostedEvents
      : savedEvents;

  return (
    <View
      style={[
        styles.safeArea,
        {
          backgroundColor: colors.bg,
          paddingTop: topPadding,
        },
      ]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xxl }}
      >
        {/* Profile Card Header */}
        <AppCard style={{ marginBottom: spacing.md, alignItems: 'center', paddingVertical: spacing.md }}>
          <Image
            source={{
              uri:
                user?.avatarUrl ||
                'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
            }}
            style={[
              styles.avatar,
              {
                borderRadius: radius.full,
                borderColor: colors.accent,
                borderWidth: 2,
              },
            ]}
          />
          <AppText variant="xl" weight="bold" style={{ marginTop: spacing.xs }}>
            {user?.name || 'Hamza Khan'}
          </AppText>
          <AppText variant="xs" color="secondary">
            {user?.email || 'hamza@example.com'}
          </AppText>

          {/* Role Badge */}
          <View
            style={[
              styles.roleBadge,
              {
                backgroundColor: colors.accentLight,
                borderRadius: radius.full,
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.xs / 2,
                marginTop: spacing.xs,
              },
            ]}
          >
            <Ionicons name="shield-checkmark" size={14} color={colors.accent} />
            <AppText variant="xs" weight="bold" color="accent" style={{ marginLeft: 4 }}>
              VERIFIED ORGANIZER
            </AppText>
          </View>

          {/* User Live Stats Bar */}
          <View
            style={[
              styles.statsBar,
              {
                borderTopColor: colors.border,
                borderTopWidth: 1,
                marginTop: spacing.md,
                paddingTop: spacing.md,
                width: '100%',
              },
            ]}
          >
            <TouchableOpacity
              onPress={() => setActiveTab('attending')}
              style={styles.statBox}
            >
              <AppText variant="lg" weight="bold" color={activeTab === 'attending' ? 'accent' : 'primary'}>
                {attendingEvents.length}
              </AppText>
              <AppText variant="xs" color="secondary">
                Attending
              </AppText>
            </TouchableOpacity>

            <View style={{ width: 1, height: 28, backgroundColor: colors.border }} />

            <TouchableOpacity
              onPress={() => setActiveTab('hosted')}
              style={styles.statBox}
            >
              <AppText variant="lg" weight="bold" color={activeTab === 'hosted' ? 'accent' : 'primary'}>
                {hostedEvents.length}
              </AppText>
              <AppText variant="xs" color="secondary">
                Hosted
              </AppText>
            </TouchableOpacity>

            <View style={{ width: 1, height: 28, backgroundColor: colors.border }} />

            <TouchableOpacity
              onPress={() => setActiveTab('saved')}
              style={styles.statBox}
            >
              <AppText variant="lg" weight="bold" color={activeTab === 'saved' ? 'accent' : 'primary'}>
                {savedEvents.length}
              </AppText>
              <AppText variant="xs" color="secondary">
                Saved
              </AppText>
            </TouchableOpacity>
          </View>
        </AppCard>

        {/* Tab Switcher Bar */}
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: spacing.md }}>
          <AppChip
            label={`Attending (${attendingEvents.length})`}
            selected={activeTab === 'attending'}
            onPress={() => setActiveTab('attending')}
          />
          <AppChip
            label={`Hosted (${hostedEvents.length})`}
            selected={activeTab === 'hosted'}
            onPress={() => setActiveTab('hosted')}
          />
          <AppChip
            label={`Saved (${savedEvents.length})`}
            selected={activeTab === 'saved'}
            onPress={() => setActiveTab('saved')}
          />
        </View>

        {/* Tab Content Event Feed */}
        <View style={{ marginBottom: spacing.md }}>
          {currentTabEvents.length === 0 ? (
            <AppCard style={{ alignItems: 'center', paddingVertical: spacing.lg }}>
              <Ionicons name="calendar-outline" size={32} color={colors.textMuted} />
              <AppText variant="sm" color="secondary" style={{ marginTop: spacing.xs }}>
                No events in this category.
              </AppText>
            </AppCard>
          ) : (
            currentTabEvents.map((item) => (
              <EventCard
                key={item.id}
                event={item}
                onPress={() => router.push({ pathname: '/event/[id]', params: { id: item.id } })}
              />
            ))
          )}
        </View>

        {/* Appearance & Theme Settings Section */}
        <AppCard style={{ marginBottom: spacing.md }}>
          <AppText variant="md" weight="bold" style={{ marginBottom: spacing.sm }}>
            Appearance & Theme
          </AppText>

          <View style={styles.themeRow}>
            {(['system', 'light', 'dark'] as const).map((mode) => (
              <TouchableOpacity
                key={mode}
                activeOpacity={0.8}
                onPress={() => setThemeMode(mode)}
                style={[
                  styles.themeOptionBtn,
                  {
                    backgroundColor:
                      themeMode === mode ? colors.accent : colors.surfaceElevated,
                    borderRadius: radius.full,
                    paddingVertical: spacing.xs + 2,
                    borderColor:
                      themeMode === mode ? colors.accent : colors.border,
                    borderWidth: 1,
                  },
                ]}
              >
                <Ionicons
                  name={
                    mode === 'system'
                      ? 'phone-portrait-outline'
                      : mode === 'light'
                      ? 'sunny-outline'
                      : 'moon-outline'
                  }
                  size={16}
                  color={themeMode === mode ? '#FFFFFF' : colors.textPrimary}
                />
                <AppText
                  variant="xs"
                  weight="semibold"
                  customColor={themeMode === mode ? '#FFFFFF' : colors.textPrimary}
                  style={{ marginLeft: 4, textTransform: 'capitalize' }}
                >
                  {mode}
                </AppText>
              </TouchableOpacity>
            ))}
          </View>
        </AppCard>

        {/* Account Options */}
        <AppCard style={{ marginBottom: spacing.md }}>
          <AppText variant="md" weight="bold" style={{ marginBottom: spacing.xs }}>
            Account Options
          </AppText>

          <TouchableOpacity
            onPress={() => Alert.alert('Edit Profile', 'Profile editor opening soon.')}
            style={[
              styles.optionItem,
              { borderBottomColor: colors.border, borderBottomWidth: 1 },
            ]}
          >
            <Ionicons name="person-outline" size={20} color={colors.accent} />
            <AppText variant="md" weight="medium" style={{ flex: 1, marginLeft: spacing.sm }}>
              Edit Profile Info
            </AppText>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionItem}
            onPress={() => router.push('/(auth)/login')}
          >
            <Ionicons name="log-in-outline" size={20} color={colors.accent} />
            <AppText variant="md" weight="medium" style={{ flex: 1, marginLeft: spacing.sm }}>
              Switch Account / Sign Out
            </AppText>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </AppCard>

        <AppButton
          title="Log Out"
          variant="outline"
          fullWidth
          onPress={() => router.push('/(auth)/login')}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  avatar: {
    width: 72,
    height: 72,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statBox: {
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  themeOptionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
});
