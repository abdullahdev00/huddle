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
  Modal,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../theme';
import { useAuth } from '../../hooks/useAuth';
import { AppText, AppCard, AppButton } from '../../components/ui';
import { EventCard } from '../../components/features/EventCard';
import { eventsRepository } from '../../data/eventsRepository';
import { EventItem } from '../../types/event';
import { userService, FullUserProfile } from '../../services/userService';

export default function ProfileScreen() {
  const { colors, spacing, radius, themeMode, setThemeMode } = useTheme();
  const { user, profile, logout, refreshProfile } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top || 0, Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 47);

  const [activeTab, setActiveTab] = useState<'all' | 'attending' | 'hosted' | 'saved'>('all');
  const [viewMode, setViewMode] = useState<'list' | 'compact'>('list');
  const [allEvents, setAllEvents] = useState<EventItem[]>([]);
  const [hostedEventsList, setHostedEventsList] = useState<EventItem[]>([]);
  const [attendingEventsList, setAttendingEventsList] = useState<EventItem[]>([]);
  const [savedEventsList, setSavedEventsList] = useState<EventItem[]>([]);
  const [fullProfile, setFullProfile] = useState<FullUserProfile | null>(null);

  // Modals
  const [qrModalVisible, setQrModalVisible] = useState(false);
  const [themeModalVisible, setThemeModalVisible] = useState(false);
  const [ticketsModalVisible, setTicketsModalVisible] = useState(false);
  const [actionSheetVisible, setActionSheetVisible] = useState(false);
  const [modalMode, setModalMode] = useState<'organizer' | 'attending'>('organizer');
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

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

      if (user?.uid) {
        const userHosted = await eventsRepository.getEventsByOrganizer(user.uid);
        setHostedEventsList(userHosted);

        const userAttending = await eventsRepository.getUserAttendingEvents(user.uid);
        setAttendingEventsList(userAttending);

        const userSaved = await eventsRepository.getUserSavedEvents(user.uid);
        setSavedEventsList(userSaved);
      }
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
    Alert.alert('Sign Out', 'Are you sure you want to log out of Huddle?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const handleCardPress = (event: EventItem) => {
    setSelectedEvent(event);
    const isOwner = event.organizerId === user?.uid || (fullProfile?.role === 'organizer' && activeTab === 'hosted');

    if (isOwner) {
      setModalMode('organizer');
      setActionSheetVisible(true);
    } else if (activeTab === 'attending' || event.attendeeIds.includes(user?.uid || 'usr-1')) {
      setModalMode('attending');
      setActionSheetVisible(true);
    } else {
      router.push({ pathname: '/event/[id]', params: { id: event.id } });
    }
  };

  const handleCancelRsvp = () => {
    if (!selectedEvent || !user?.uid) return;
    Alert.alert(
      'Cancel RSVP',
      `Are you sure you want to cancel your attendance for "${selectedEvent.title}"?`,
      [
        { text: 'Keep Ticket', style: 'cancel' },
        {
          text: 'Cancel RSVP',
          style: 'destructive',
          onPress: async () => {
            try {
              await eventsRepository.toggleRSVP(selectedEvent.id, user.uid);
              setActionSheetVisible(false);
              setSelectedEvent(null);
              await fetchProfileEvents();
              Alert.alert('RSVP Cancelled', 'Your ticket for this event has been cancelled.');
            } catch (err) {
              console.error('Failed to cancel RSVP:', err);
              Alert.alert('Error', 'Could not cancel RSVP.');
            }
          },
        },
      ]
    );
  };
  // Avatar Upload Handler
  const handleAvatarUpload = async () => {
    try {
      setUploadingAvatar(true);

      // Web upload handling
      if (typeof document !== 'undefined') {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';

        input.onchange = (e: Event) => {
          const target = e.target as HTMLInputElement;
          const file = target?.files?.[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = async () => {
              if (reader.result && user?.uid) {
                const base64Uri = reader.result.toString();
                await updateAvatarInFirestore(base64Uri);
              }
              setUploadingAvatar(false);
            };
            reader.readAsDataURL(file);
          } else {
            setUploadingAvatar(false);
          }
        };
        input.click();
        return;
      }

      // Native mobile gallery picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets?.[0] && user?.uid) {
        const asset = result.assets[0];
        const avatarUri = asset.base64
          ? `data:image/jpeg;base64,${asset.base64}`
          : asset.uri;
        await updateAvatarInFirestore(avatarUri);
      }
    } catch (err) {
      console.error('Failed to pick avatar:', err);
      Alert.alert('Upload Failed', 'Could not access image gallery.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const updateAvatarInFirestore = async (avatarUri: string) => {
    if (!user?.uid) return;
    try {
      const currentProfileData: FullUserProfile = fullProfile || {
        uid: user.uid,
        role: 'user',
        name: profile.name || 'User',
        email: profile.email || '',
        phone: '',
        whatsapp: '',
        city: '',
        bio: '',
      };

      const updated = {
        ...currentProfileData,
        avatarUrl: avatarUri,
      };

      await userService.saveUserProfile(updated);
      setFullProfile(updated);
      await refreshProfile();
      Alert.alert('Profile Updated', 'Your profile picture has been updated successfully!');
    } catch (err) {
      console.error('Failed to save avatar:', err);
      Alert.alert('Error', 'Could not update profile avatar.');
    }
  };

  // Event Lists for tabs
  const attendingEvents = attendingEventsList.length > 0 ? attendingEventsList : allEvents.filter((e) => e.attendeeIds?.includes(user?.uid || 'usr-1'));
  const hostedEvents = hostedEventsList.length > 0 ? hostedEventsList : allEvents.filter((e) => e.organizerId === user?.uid);
  const savedEvents = savedEventsList;

  const currentTabRaw =
    activeTab === 'all'
      ? allEvents
      : activeTab === 'attending'
      ? attendingEvents
      : activeTab === 'hosted'
      ? hostedEvents
      : savedEvents;

  // Limit feed to max 5 events on profile screen
  const visibleFeedEvents = currentTabRaw.slice(0, 5);
  const hasMoreEvents = currentTabRaw.length > 5;

  const displayName = fullProfile?.name || profile.name;
  const displayAvatar = fullProfile?.avatarUrl || profile.avatarUrl;
  const isOrganizer = fullProfile?.role === 'organizer';

  const handleDeleteEvent = () => {
    if (!selectedEvent) return;
    Alert.alert(
      'Delete Event Post',
      `Are you sure you want to permanently delete "${selectedEvent.title}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await eventsRepository.deleteEvent(selectedEvent.id);
              setActionSheetVisible(false);
              setSelectedEvent(null);
              await fetchProfileEvents();
              Alert.alert('Event Deleted', 'The event has been permanently removed.');
            } catch (err) {
              console.error('Failed to delete event:', err);
              Alert.alert('Error', 'Could not delete event.');
            }
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.safeArea, { backgroundColor: colors.bg, paddingTop: topPadding }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xxl }}
      >
        {/* In-Page Profile Card Header */}
        <AppCard style={styles.profileCard}>
          {/* Top Right Action Buttons (QR Pass & Edit Profile) */}
          <View style={styles.topRightActions}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setQrModalVisible(true)}
              style={[styles.cornerIconBtn, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
            >
              <Ionicons name="qr-code-outline" size={18} color={colors.brandPrimary} />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push('/profile-setup' as any)}
              style={[styles.cornerIconBtn, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
            >
              <Ionicons name="create-outline" size={18} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Avatar with Camera Badge Upload */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleAvatarUpload}
            disabled={uploadingAvatar}
            style={styles.avatarWrapper}
          >
            <Image
              source={{ uri: displayAvatar }}
              style={[
                styles.avatar,
                {
                  borderRadius: radius.full,
                  borderColor: colors.brandPrimary,
                  borderWidth: 3,
                },
              ]}
              contentFit="cover"
            />
            {uploadingAvatar ? (
              <View style={[styles.avatarOverlay, { borderRadius: radius.full }]}>
                <ActivityIndicator size="small" color="#FFFFFF" />
              </View>
            ) : (
              <View style={[styles.cameraBadge, { backgroundColor: colors.brandPrimary, borderRadius: radius.full }]}>
                <Ionicons name="camera" size={14} color="#FFFFFF" />
              </View>
            )}
          </TouchableOpacity>

          <AppText variant="xl" weight="bold" style={{ marginTop: spacing.sm }}>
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
                  : colors.brandLight,
                borderRadius: radius.full,
                paddingHorizontal: spacing.md,
                paddingVertical: 4,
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
                  : colors.brandPrimary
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
                  : colors.brandPrimary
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

          {/* Social Links Row */}
          {(!!fullProfile?.linkedinUrl || !!fullProfile?.twitterUrl || !!fullProfile?.githubUrl || !!fullProfile?.websiteUrl) && (
            <View style={{ flexDirection: 'row', gap: 16, marginTop: 12 }}>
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
        </AppCard>

        {/* Organizer Application Under Review Alert Banner */}
        {isOrganizer && fullProfile?.isVerified === false && (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => router.push('/organizer-under-review' as any)}
            style={[styles.wizardPromoBox, { backgroundColor: '#F59E0B' }]}
          >
            <View style={{ flex: 1 }}>
              <AppText variant="md" weight="bold" customColor="#FFFFFF">
                Application Under Review
              </AppText>
              <AppText variant="xs" customColor="rgba(255,255,255,0.9)" style={{ marginTop: 2 }}>
                CNIC verification processing. Tap to check review status.
              </AppText>
            </View>
            <Ionicons name="time" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        )}

        {/* Single Unified Capsule Filter Bar & Layout Toggle Header */}
        <View style={styles.sectionHeaderRow}>
          {/* Capsule Tab Buttons */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setActiveTab('all')}
                style={[
                  styles.capsuleTabBtn,
                  {
                    backgroundColor: activeTab === 'all' ? colors.brandPrimary : colors.surfaceElevated,
                    borderColor: activeTab === 'all' ? colors.brandPrimary : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="apps-outline"
                  size={14}
                  color={activeTab === 'all' ? '#FFFFFF' : colors.textPrimary}
                />
                <AppText
                  variant="xs"
                  weight="bold"
                  customColor={activeTab === 'all' ? '#FFFFFF' : colors.textPrimary}
                  style={{ marginLeft: 6 }}
                >
                  All ({allEvents.length})
                </AppText>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setActiveTab('attending')}
                style={[
                  styles.capsuleTabBtn,
                  {
                    backgroundColor: activeTab === 'attending' ? colors.brandPrimary : colors.surfaceElevated,
                    borderColor: activeTab === 'attending' ? colors.brandPrimary : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="ticket-outline"
                  size={14}
                  color={activeTab === 'attending' ? '#FFFFFF' : colors.textPrimary}
                />
                <AppText
                  variant="xs"
                  weight="bold"
                  customColor={activeTab === 'attending' ? '#FFFFFF' : colors.textPrimary}
                  style={{ marginLeft: 6 }}
                >
                  Attending ({attendingEvents.length})
                </AppText>
              </TouchableOpacity>

              {isOrganizer && (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setActiveTab('hosted')}
                  style={[
                    styles.capsuleTabBtn,
                    {
                      backgroundColor: activeTab === 'hosted' ? colors.brandPrimary : colors.surfaceElevated,
                      borderColor: activeTab === 'hosted' ? colors.brandPrimary : colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="calendar-outline"
                    size={14}
                    color={activeTab === 'hosted' ? '#FFFFFF' : colors.textPrimary}
                  />
                  <AppText
                    variant="xs"
                    weight="bold"
                    customColor={activeTab === 'hosted' ? '#FFFFFF' : colors.textPrimary}
                    style={{ marginLeft: 6 }}
                  >
                    Hosted ({hostedEvents.length})
                  </AppText>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setActiveTab('saved')}
                style={[
                  styles.capsuleTabBtn,
                  {
                    backgroundColor: activeTab === 'saved' ? colors.brandPrimary : colors.surfaceElevated,
                    borderColor: activeTab === 'saved' ? colors.brandPrimary : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="bookmark-outline"
                  size={14}
                  color={activeTab === 'saved' ? '#FFFFFF' : colors.textPrimary}
                />
                <AppText
                  variant="xs"
                  weight="bold"
                  customColor={activeTab === 'saved' ? '#FFFFFF' : colors.textPrimary}
                  style={{ marginLeft: 6 }}
                >
                  Saved ({savedEvents.length})
                </AppText>
              </TouchableOpacity>
            </View>
          </ScrollView>

          {/* List vs Compact Row View Toggle Buttons (iOS Liquid Glass pill) */}
          <View style={styles.liquidGlassToggleContainer}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setViewMode('list')}
              style={[
                styles.viewToggleBtn,
                { backgroundColor: viewMode === 'list' ? colors.brandPrimary : 'transparent' },
              ]}
            >
              <Ionicons name="list-outline" size={16} color={viewMode === 'list' ? '#FFFFFF' : colors.textMuted} />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setViewMode('compact')}
              style={[
                styles.viewToggleBtn,
                { backgroundColor: viewMode === 'compact' ? colors.brandPrimary : 'transparent' },
              ]}
            >
              <Ionicons name="grid-outline" size={16} color={viewMode === 'compact' ? '#FFFFFF' : colors.textMuted} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Tab Content Event Feed (Max 5 items displayed) */}
        <View style={{ marginBottom: spacing.md }}>
          {visibleFeedEvents.length === 0 ? (
            <AppCard style={{ alignItems: 'center', paddingVertical: spacing.lg }}>
              <Ionicons name="calendar-outline" size={36} color={colors.textMuted} />
              <AppText variant="sm" color="secondary" style={{ marginTop: spacing.xs }}>
                No {activeTab} events found.
              </AppText>
            </AppCard>
          ) : (
            visibleFeedEvents.map((item: EventItem) => (
              <EventCard
                key={item.id}
                event={item}
                compact={viewMode === 'compact'}
                onPress={() => handleCardPress(item)}
              />
            ))
          )}

          {/* View All Events Button if more than 5 */}
          {(hasMoreEvents || currentTabRaw.length > 0) && (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push({ pathname: '/my-events', params: { tab: activeTab } })}
              style={[styles.viewAllBtn, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
            >
              <AppText variant="sm" weight="bold" customColor={colors.brandPrimary}>
                View All {currentTabRaw.length} {activeTab.toUpperCase()} Events
              </AppText>
              <Ionicons name="chevron-forward" size={16} color={colors.brandPrimary} style={{ marginLeft: 4 }} />
            </TouchableOpacity>
          )}
        </View>

        {/* Account Options Card */}
        <AppCard style={{ marginBottom: spacing.md }}>
          <AppText variant="md" weight="bold" style={{ marginBottom: spacing.xs }}>
            Account Options
          </AppText>

          {/* Option 1: My Event Tickets */}
          <TouchableOpacity
            style={[styles.optionItem, { borderBottomColor: colors.border, borderBottomWidth: 1 }]}
            onPress={() => setTicketsModalVisible(true)}
          >
            <Ionicons name="ticket-outline" size={20} color={colors.brandPrimary} />
            <AppText variant="md" weight="medium" style={{ flex: 1, marginLeft: spacing.sm }}>
              My Event Tickets
            </AppText>

            <View style={[styles.ticketBadgePill, { backgroundColor: colors.brandLight }]}>
              <AppText variant="xs" weight="bold" customColor={colors.brandPrimary}>
                {attendingEvents.length} Active
              </AppText>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} style={{ marginLeft: 6 }} />
          </TouchableOpacity>

          {/* Option 2: Appearance & Theme (Sheet Trigger) */}
          <TouchableOpacity
            style={[styles.optionItem, { borderBottomColor: colors.border, borderBottomWidth: 1 }]}
            onPress={() => setThemeModalVisible(true)}
          >
            <Ionicons name="color-palette-outline" size={20} color="#8B5CF6" />
            <AppText variant="md" weight="medium" style={{ flex: 1, marginLeft: spacing.sm }}>
              Appearance & Theme
            </AppText>
            <AppText variant="xs" color="secondary" style={{ textTransform: 'capitalize', marginRight: 4 }}>
              {themeMode}
            </AppText>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          {/* Option 3: Edit Profile & Verification */}
          <TouchableOpacity
            onPress={() => router.push('/profile-setup' as any)}
            style={[styles.optionItem, { borderBottomColor: colors.border, borderBottomWidth: 1 }]}
          >
            <Ionicons name="person-outline" size={20} color={colors.accent} />
            <AppText variant="md" weight="medium" style={{ flex: 1, marginLeft: spacing.sm }}>
              Edit Profile & Verification
            </AppText>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          {/* Option 4: Sign Out */}
          <TouchableOpacity
            style={styles.optionItem}
            onPress={handleLogout}
          >
            <Ionicons name="log-out-outline" size={20} color={colors.danger} />
            <AppText variant="md" weight="semibold" customColor={colors.danger} style={{ flex: 1, marginLeft: spacing.sm }}>
              Sign Out
            </AppText>
            <Ionicons name="chevron-forward" size={18} color={colors.danger} />
          </TouchableOpacity>
        </AppCard>
      </ScrollView>

      {/* 1. Theme Selector Bottom Sheet Modal */}
      <Modal
        visible={themeModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setThemeModalVisible(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setThemeModalVisible(false)}
          style={styles.modalOverlay}
        >
          <TouchableOpacity activeOpacity={1} style={[styles.modalSheet, { backgroundColor: colors.surface }]}>
            <View style={[styles.sheetHeader, { borderBottomColor: colors.border }]}>
              <AppText variant="md" weight="bold">
                Appearance & Theme
              </AppText>
              <TouchableOpacity onPress={() => setThemeModalVisible(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={22} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <View style={{ paddingVertical: 16 }}>
              <AppText variant="xs" color="secondary" style={{ marginBottom: 12 }}>
                Choose your preferred app appearance interface:
              </AppText>

              {(['system', 'light', 'dark'] as const).map((mode) => {
                const isSelected = themeMode === mode;
                return (
                  <TouchableOpacity
                    key={mode}
                    activeOpacity={0.8}
                    onPress={() => {
                      setThemeMode(mode);
                      setThemeModalVisible(false);
                    }}
                    style={[
                      styles.sheetOptionRow,
                      {
                        backgroundColor: isSelected ? colors.brandLight : colors.surfaceElevated,
                        borderColor: isSelected ? colors.brandPrimary : colors.border,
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
                      size={20}
                      color={isSelected ? colors.brandPrimary : colors.textPrimary}
                    />
                    <AppText
                      variant="md"
                      weight={isSelected ? 'bold' : 'regular'}
                      customColor={isSelected ? colors.brandPrimary : undefined}
                      style={{ marginLeft: 12, flex: 1, textTransform: 'capitalize' }}
                    >
                      {mode} Mode
                    </AppText>
                    {isSelected && (
                      <Ionicons name="checkmark-circle" size={20} color={colors.brandPrimary} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <AppButton
              title="Close"
              variant="outline"
              size="lg"
              onPress={() => setThemeModalVisible(false)}
              style={{ borderRadius: radius.full }}
            />
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* 2. My Event Tickets Bottom Sheet Modal */}
      <Modal
        visible={ticketsModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setTicketsModalVisible(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setTicketsModalVisible(false)}
          style={styles.modalOverlay}
        >
          <TouchableOpacity activeOpacity={1} style={[styles.modalSheet, { backgroundColor: colors.surface }]}>
            <View style={[styles.sheetHeader, { borderBottomColor: colors.border }]}>
              <AppText variant="md" weight="bold">
                My Booked Tickets ({attendingEvents.length})
              </AppText>
              <TouchableOpacity onPress={() => setTicketsModalVisible(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={22} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 360, paddingVertical: 16 }}>
              {attendingEvents.map((t: EventItem) => (
                <TouchableOpacity
                  key={t.id}
                  activeOpacity={0.8}
                  onPress={() => {
                    setTicketsModalVisible(false);
                    setQrModalVisible(true);
                  }}
                  style={[
                    styles.ticketCardRow,
                    { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
                  ]}
                >
                  <Ionicons name="qr-code" size={32} color={colors.brandPrimary} />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <AppText variant="sm" weight="bold" numberOfLines={1}>
                      {t.title}
                    </AppText>
                    <AppText variant="xs" color="secondary" style={{ marginTop: 2 }}>
                      {t.location?.city} • {t.isFree !== false ? 'FREE Pass' : `${t.currency || 'PKR'} ${t.price}`}
                    </AppText>
                  </View>
                  <View style={[styles.ticketBadgePill, { backgroundColor: '#10B98122' }]}>
                    <AppText variant="xs" weight="bold" customColor="#10B981">
                      VALID PASS
                    </AppText>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <AppButton
              title="Close"
              variant="outline"
              size="lg"
              onPress={() => setTicketsModalVisible(false)}
              style={{ borderRadius: radius.full }}
            />
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* 3. QR Code Pass Modal */}
      <Modal
        visible={qrModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setQrModalVisible(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setQrModalVisible(false)}
          style={styles.modalOverlay}
        >
          <TouchableOpacity activeOpacity={1} style={[styles.modalSheet, { backgroundColor: colors.surface }]}>
            <View style={[styles.sheetHeader, { borderBottomColor: colors.border }]}>
              <AppText variant="md" weight="bold">
                My Huddle QR Pass
              </AppText>
              <TouchableOpacity onPress={() => setQrModalVisible(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={22} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <View style={{ alignItems: 'center', paddingVertical: 20 }}>
              <View style={[styles.qrContainer, { backgroundColor: '#FFFFFF', borderColor: colors.border }]}>
                <Ionicons name="qr-code" size={170} color="#1E293B" />
              </View>

              <AppText variant="lg" weight="bold" style={{ marginTop: 14 }}>
                {displayName}
              </AppText>

              <AppText variant="xs" color="secondary" style={{ marginTop: 4 }}>
                ID: {user?.uid ? `${user.uid.slice(0, 12)}...` : 'HUDDLE-PASS-2026'}
              </AppText>

              <View style={[styles.statusPill, { backgroundColor: colors.brandLight, marginTop: 10 }]}>
                <AppText variant="xs" weight="bold" customColor={colors.brandPrimary}>
                  DIGITAL EVENT QR TICKET
                </AppText>
              </View>

              <AppText
                variant="xs"
                color="secondary"
                align="center"
                style={{ marginTop: 10, paddingHorizontal: 20, lineHeight: 18 }}
              >
                Show this QR code at event entrances for instant entry verification.
              </AppText>
            </View>

            <AppButton
              title="Close"
              variant="outline"
              size="lg"
              onPress={() => setQrModalVisible(false)}
              style={{ borderRadius: radius.full }}
            />
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* 4. Event Action Sheet Modal (View, Edit & Delete Options) */}
      <Modal
        visible={actionSheetVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setActionSheetVisible(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setActionSheetVisible(false)}
          style={styles.modalOverlay}
        >
          <TouchableOpacity activeOpacity={1} style={[styles.modalSheet, { backgroundColor: colors.surface }]}>
            <View style={[styles.sheetHeader, { borderBottomColor: colors.border }]}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <AppText variant="md" weight="bold" numberOfLines={1}>
                  {selectedEvent?.title}
                </AppText>
                <AppText variant="xs" color="secondary">
                  {modalMode === 'organizer'
                    ? `Status: ${selectedEvent?.status?.toUpperCase() || 'APPROVED'}`
                    : '• Confirmed Attendance Ticket'}
                </AppText>
              </View>
              <TouchableOpacity onPress={() => setActionSheetVisible(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={22} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <View style={{ paddingVertical: 16 }}>
              {/* Option 1: View Event Page */}
              <TouchableOpacity
                style={[styles.actionOptionRow, { borderBottomColor: colors.border }]}
                onPress={() => {
                  setActionSheetVisible(false);
                  if (selectedEvent) {
                    router.push({ pathname: '/event/[id]', params: { id: selectedEvent.id } });
                  }
                }}
              >
                <Ionicons name="eye-outline" size={20} color={colors.brandPrimary} />
                <AppText variant="md" weight="medium" style={{ flex: 1, marginLeft: 12 }}>
                  View Event Details
                </AppText>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </TouchableOpacity>

              {modalMode === 'organizer' ? (
                <>
                  {/* Option 2 (Organizer): Edit Event Details */}
                  <TouchableOpacity
                    style={[styles.actionOptionRow, { borderBottomColor: colors.border }]}
                    onPress={() => {
                      setActionSheetVisible(false);
                      if (selectedEvent) {
                        router.push({ pathname: '/create', params: { editId: selectedEvent.id } });
                      }
                    }}
                  >
                    <Ionicons name="create-outline" size={20} color="#8B5CF6" />
                    <AppText variant="md" weight="medium" style={{ flex: 1, marginLeft: 12 }}>
                      Edit Event Details
                    </AppText>
                    <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                  </TouchableOpacity>

                  {/* Option 3 (Organizer): Delete Event */}
                  <TouchableOpacity style={styles.actionOptionRow} onPress={handleDeleteEvent}>
                    <Ionicons name="trash-outline" size={20} color={colors.danger} />
                    <AppText variant="md" weight="semibold" customColor={colors.danger} style={{ flex: 1, marginLeft: 12 }}>
                      Delete Event Post
                    </AppText>
                    <Ionicons name="chevron-forward" size={18} color={colors.danger} />
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  {/* Option 2 (Attending): View Digital Ticket QR */}
                  <TouchableOpacity
                    style={[styles.actionOptionRow, { borderBottomColor: colors.border }]}
                    onPress={() => {
                      setActionSheetVisible(false);
                      setQrModalVisible(true);
                    }}
                  >
                    <Ionicons name="qr-code-outline" size={20} color="#8B5CF6" />
                    <AppText variant="md" weight="medium" style={{ flex: 1, marginLeft: 12 }}>
                      View Entry Ticket QR Pass
                    </AppText>
                    <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                  </TouchableOpacity>

                  {/* Option 3 (Attending): Cancel RSVP */}
                  <TouchableOpacity style={styles.actionOptionRow} onPress={handleCancelRsvp}>
                    <Ionicons name="close-circle-outline" size={20} color={colors.danger} />
                    <AppText variant="md" weight="semibold" customColor={colors.danger} style={{ flex: 1, marginLeft: 12 }}>
                      Cancel RSVP Ticket
                    </AppText>
                    <Ionicons name="chevron-forward" size={18} color={colors.danger} />
                  </TouchableOpacity>
                </>
              )}
            </View>

            <AppButton
              title="Cancel"
              variant="outline"
              size="lg"
              onPress={() => setActionSheetVisible(false)}
              style={{ borderRadius: radius.full }}
            />
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  profileCard: {
    marginBottom: 16,
    alignItems: 'center',
    paddingVertical: 20,
    position: 'relative',
  },
  topRightActions: {
    position: 'absolute',
    top: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cornerIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  avatarWrapper: {
    position: 'relative',
    marginTop: 6,
  },
  avatar: {
    width: 84,
    height: 84,
  },
  avatarOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  wizardPromoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    marginBottom: 16,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 8,
  },
  capsuleTabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  liquidGlassToggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(150, 150, 150, 0.12)',
  },
  viewToggleBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    marginTop: 8,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  ticketBadgePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  closeBtn: {
    padding: 4,
  },
  sheetOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
  },
  ticketCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
  },
  actionOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  qrContainer: {
    padding: 16,
    borderRadius: 24,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  statusPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
});
