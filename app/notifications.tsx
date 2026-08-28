import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  StatusBar,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { AppText, AppCard } from '../components/ui';

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  type: 'event' | 'system' | 'rsvp';
  read: boolean;
}

const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-1',
    title: 'RSVP Confirmed!',
    body: 'You are attending HackGovt 2026. Added to your calendar.',
    time: '2 hours ago',
    type: 'rsvp',
    read: false,
  },
  {
    id: 'n-2',
    title: 'New Hackathon in Karachi',
    body: 'Code for Pakistan published a new event: HackGovt 2026.',
    time: '1 day ago',
    type: 'event',
    read: true,
  },
  {
    id: 'n-3',
    title: 'Organizer Verification Approved',
    body: 'Your organizer account has been verified by Huddle Admin.',
    time: '3 days ago',
    type: 'system',
    read: true,
  },
];

export default function NotificationsScreen() {
  const { colors, spacing, radius } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top || 0, Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 47);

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
      {/* Top Header Bar */}
      <View
        style={[
          styles.headerBar,
          {
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            borderBottomColor: colors.border,
            borderBottomWidth: 1,
            backgroundColor: colors.surface,
          },
        ]}
      >
        <TouchableOpacity activeOpacity={0.8} onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <AppText variant="lg" weight="bold" color="primary">
          Alerts & Activity
        </AppText>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        {MOCK_NOTIFICATIONS.map((item) => (
          <AppCard
            key={item.id}
            elevated={!item.read}
            style={
              !item.read
                ? {
                    marginBottom: spacing.sm,
                    borderColor: colors.accent,
                    backgroundColor: colors.surfaceElevated,
                  }
                : { marginBottom: spacing.sm }
            }
          >
            <View style={styles.notifRow}>
              <View
                style={[
                  styles.iconCircle,
                  {
                    backgroundColor:
                      item.type === 'rsvp'
                        ? colors.accentLight
                        : colors.surfaceElevated,
                    borderRadius: radius.full,
                  },
                ]}
              >
                <Ionicons
                  name={
                    item.type === 'rsvp'
                      ? 'checkmark-circle'
                      : item.type === 'event'
                      ? 'sparkles'
                      : 'shield-checkmark'
                  }
                  size={20}
                  color={colors.accent}
                />
              </View>

              <View style={{ flex: 1, marginLeft: spacing.sm }}>
                <View style={styles.headerRow}>
                  <AppText variant="md" weight="semibold">
                    {item.title}
                  </AppText>
                  <AppText variant="xs" color="muted">
                    {item.time}
                  </AppText>
                </View>
                <AppText variant="sm" color="secondary" style={{ marginTop: 2 }}>
                  {item.body}
                </AppText>
              </View>
            </View>
          </AppCard>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    padding: 4,
  },
  notifRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconCircle: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
