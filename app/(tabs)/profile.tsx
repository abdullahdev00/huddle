import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  StatusBar,
  Platform,
  TouchableOpacity,
  Alert,
  Linking,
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
import { userService, FullUserProfile } from '../../services/userService';
import { encryptionService } from '../../services/encryptionService';

export default function ProfileScreen() {
  const { colors, spacing, radius, themeMode, setThemeMode } = useTheme();
  const { user, profile, logout } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top || 0, Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 47);

  const [activeTab, setActiveTab] = useState<'attending' | 'hosted' | 'saved'>('attending');
  const [allEvents, setAllEvents] = useState<EventItem[]>([]);
  const [fullProfile, setFullProfile] = useState<FullUserProfile | null>(null);
  const isEncryptedEnabled = encryptionService.isEncryptionEnabled();

  useEffect(() => {
    fetchProfileEvents();
    if (user?.uid) {
      fetchFullUserProfile(user.uid);
    }
  }, [user?.uid]);

  const fetchProfileEvents = async () => {
    try {
      const data = await eventsRepository.getEvents();
      setAllEvents(data);
    } catch (err) {
      console.error('Failed to load profile events:', err);
    }
  };

  const fetchFullUserProfile = async (uid: string) => {
    try {
      const data = await userService.getUserProfile(uid);
      if (data) {
        setFullProfile(data);
      }
    } catch (err) {
      console.error('Failed to load full user profile:', err);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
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

  const displayName = fullProfile?.name || profile.name;
  const isOrganizer = fullProfile?.role === 'organizer';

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
              uri: profile.avatarUrl,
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
            {displayName}
          </AppText>
          <AppText variant="xs" color="secondary">
            {profile.email}
          </AppText>

          {/* Role & Verification Badge */}
          <View
            style={[
              styles.roleBadge,
              {
                backgroundColor: isOrganizer
                  ? fullProfile?.isVerified
                    ? '#8B5CF622'
                    : '#EF444422'
                  : colors.accentLight,
                borderRadius: radius.full,
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.xs / 2,
                marginTop: spacing.xs,
              },
            ]}
          >
            <Ionicons
              name={
                isOrganizer
                  ? fullProfile?.isVerified
                    ? 'checkmark-circle'
                    : 'alert-circle'
                  : 'shield-checkmark'
              }
              size={14}
              color={
                isOrganizer
                  ? fullProfile?.isVerified
                    ? '#8B5CF6'
                    : '#EF4444'
                  : colors.accent
              }
            />
            <AppText
              variant="xs"
              weight="bold"
              customColor={
                isOrganizer
                  ? fullProfile?.isVerified
                    ? '#8B5CF6'
                    : '#EF4444'
                  : colors.accent
              }
              style={{ marginLeft: 4 }}
            >
              {isOrganizer
                ? fullProfile?.isVerified
                  ? 'VERIFIED ORGANIZER'
                  : 'UNVERIFIED ORGANIZER'
                : 'COMMUNITY MEMBER'}
            </AppText>
          </View>

          {/* Location & Bio */}
          {!!fullProfile?.city && (
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
              <Ionicons name="location-outline" size={14} color={colors.textMuted} />
              <AppText variant="xs" color="secondary" style={{ marginLeft: 4 }}>
                {fullProfile.city}
              </AppText>
            </View>
          )}

          {!!fullProfile?.bio && (
            <AppText variant="xs" color="secondary" align="center" style={{ marginTop: 6, maxWidth: 320 }}>
              {fullProfile.bio}
            </AppText>
          )}

          {/* Contact Details & WhatsApp Button */}
          {!!fullProfile?.phone && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 }}>
              <TouchableOpacity
                onPress={() => {
                  const cleanPhone = (fullProfile.whatsapp || fullProfile.phone).replace(/\D/g, '');
                  Linking.openURL(`https://wa.me/${cleanPhone}`).catch(() =>
                    Alert.alert('WhatsApp', `Phone: ${fullProfile.phone}`)
                  );
                }}
                style={[styles.contactPill, { backgroundColor: '#25D36622', borderColor: '#25D36688' }]}
              >
                <Ionicons name="logo-whatsapp" size={16} color="#25D366" />
                <AppText variant="xs" weight="bold" customColor="#25D366" style={{ marginLeft: 4 }}>
                  WhatsApp Chat
                </AppText>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => Linking.openURL(`tel:${fullProfile.phone}`)}
                style={[styles.contactPill, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
              >
                <Ionicons name="call-outline" size={14} color={colors.textPrimary} />
                <AppText variant="xs" weight="semibold" style={{ marginLeft: 4 }}>
                  {fullProfile.phone}
                </AppText>
              </TouchableOpacity>
            </View>
          )}

          {/* Social Links Row */}
          {(!!fullProfile?.linkedinUrl || !!fullProfile?.twitterUrl || !!fullProfile?.githubUrl || !!fullProfile?.websiteUrl) && (
            <View style={{ flexDirection: 'row', gap: 14, marginTop: 12 }}>
              {!!fullProfile?.linkedinUrl && (
                <TouchableOpacity onPress={() => Linking.openURL(fullProfile.linkedinUrl!)}>
                  <Ionicons name="logo-linkedin" size={20} color="#0A66C2" />
                </TouchableOpacity>
              )}
              {!!fullProfile?.twitterUrl && (
                <TouchableOpacity onPress={() => Linking.openURL(fullProfile.twitterUrl!)}>
                  <Ionicons name="logo-twitter" size={20} color="#1DA1F2" />
                </TouchableOpacity>
              )}
              {!!fullProfile?.githubUrl && (
                <TouchableOpacity onPress={() => Linking.openURL(fullProfile.githubUrl!)}>
                  <Ionicons name="logo-github" size={20} color={colors.textPrimary} />
                </TouchableOpacity>
              )}
              {!!fullProfile?.websiteUrl && (
                <TouchableOpacity onPress={() => Linking.openURL(fullProfile.websiteUrl!)}>
                  <Ionicons name="globe-outline" size={20} color={colors.brandPrimary} />
                </TouchableOpacity>
              )}
            </View>
          )}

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

        {/* Organizer Application Under Review Banner */}
        {isOrganizer && fullProfile?.isVerified === false && (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => router.push('/organizer-under-review' as any)}
            style={[styles.wizardPromoBox, { backgroundColor: '#F59E0B' }]}
          >
            <View style={{ flex: 1 }}>
              <AppText variant="md" weight="bold" customColor="#FFFFFF">
                ⏳ Application Under Review
              </AppText>
              <AppText variant="xs" customColor="rgba(255,255,255,0.9)" style={{ marginTop: 2 }}>
                CNIC verification processing. Tap to check status.
              </AppText>
            </View>
            <Ionicons name="time" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        )}

        {/* Setup / Edit Profile Wizard Promotion Box */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => router.push('/profile-setup' as any)}
          style={[styles.wizardPromoBox, { backgroundColor: colors.brandPrimary }]}
        >
          <View style={{ flex: 1 }}>
            <AppText variant="md" weight="bold" customColor="#FFFFFF">
              {fullProfile ? 'Edit Profile Info' : 'Setup Profile'}
            </AppText>
            <AppText variant="xs" customColor="rgba(255,255,255,0.85)" style={{ marginTop: 2 }}>
              Contact, social & verification
            </AppText>
          </View>
          <Ionicons name="chevron-forward-circle" size={28} color="#FFFFFF" />
        </TouchableOpacity>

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

        {/* Tab Content Event Feed Feed */}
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
            onPress={() => router.push('/profile-setup' as any)}
            style={[
              styles.optionItem,
              { borderBottomColor: colors.border, borderBottomWidth: 1 },
            ]}
          >
            <Ionicons name="person-outline" size={20} color={colors.accent} />
            <AppText variant="md" weight="medium" style={{ flex: 1, marginLeft: spacing.sm }}>
              Edit Profile & Verification
            </AppText>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionItem}
            onPress={handleLogout}
          >
            <Ionicons name="log-out-outline" size={20} color={colors.accent} />
            <AppText variant="md" weight="medium" style={{ flex: 1, marginLeft: spacing.sm }}>
              Sign Out
            </AppText>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </AppCard>

        <AppButton
          title="Log Out"
          variant="outline"
          fullWidth
          onPress={handleLogout}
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
  contactPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  wizardPromoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    marginBottom: 16,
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
