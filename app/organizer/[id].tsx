import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Platform,
  Linking,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { Organizer, EventItem } from '../../types/event';
import { eventsRepository } from '../../data/eventsRepository';
import { AppText, AppButton, AppCard, Skeleton } from '../../components/ui';
import { EventCard } from '../../components/features/EventCard';

export default function OrganizerProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top || 0, Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 47);

  const [organizer, setOrganizer] = useState<Organizer | null>(null);
  const [organizerEvents, setOrganizerEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);

  useEffect(() => {
    if (id) {
      Promise.all([
        eventsRepository.getOrganizerById(id),
        eventsRepository.getEventsByOrganizer(id),
      ]).then(([orgRes, eventsRes]) => {
        if (orgRes) {
          setOrganizer(orgRes);
          setFollowerCount(orgRes.followersCount);
        }
        setOrganizerEvents(eventsRes);
        setLoading(false);
      });
    }
  }, [id]);

  const handleToggleFollow = () => {
    setIsFollowing((prev) => !prev);
    setFollowerCount((prev) => (isFollowing ? prev - 1 : prev + 1));
  };

  const openSocialLink = (url?: string) => {
    if (!url) return;
    Linking.openURL(url).catch((err) =>
      console.error('Failed to open social URL:', err)
    );
  };

  if (loading) {
    return (
      <View style={[styles.safeArea, { backgroundColor: colors.bg, paddingTop: topPadding }]}>
        <Skeleton height={200} />
        <View style={{ padding: spacing.md }}>
          <Skeleton height={80} width={80} style={{ borderRadius: 40, marginTop: -40, marginBottom: spacing.sm }} />
          <Skeleton height={28} width="50%" style={{ marginBottom: spacing.xs }} />
          <Skeleton height={16} width="80%" style={{ marginBottom: spacing.md }} />
          <Skeleton height={120} />
        </View>
      </View>
    );
  }

  if (!organizer) {
    return (
      <View
        style={[
          styles.safeArea,
          { backgroundColor: colors.bg, justifyContent: 'center', alignItems: 'center', paddingTop: topPadding },
        ]}
      >
        <AppText variant="lg" weight="bold">
          Organizer Not Found
        </AppText>
        <AppButton title="Go Back" onPress={() => router.back()} style={{ marginTop: spacing.md }} />
      </View>
    );
  }

  const socials = organizer.socials;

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
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xxl }}>
        {/* Cover Banner Header */}
        <View style={styles.coverContainer}>
          <Image
            source={{
              uri:
                organizer.coverUrl ||
                'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200',
            }}
            style={styles.coverImage}
            contentFit="cover"
          />

          {/* Floating Back Button */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.back()}
            style={[
              styles.backButton,
              {
                backgroundColor: colors.overlay,
                borderRadius: radius.full,
              },
            ]}
          >
            <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Profile Info Header */}
        <View style={{ paddingHorizontal: spacing.md }}>
          <View style={styles.profileHeaderRow}>
            {/* Avatar */}
            <Image
              source={{ uri: organizer.avatarUrl }}
              style={[
                styles.avatar,
                {
                  borderRadius: radius.full,
                  borderColor: colors.bg,
                  borderWidth: 3,
                },
              ]}
            />

            {/* Follow Action Button */}
            <AppButton
              title={isFollowing ? 'Following' : '+ Follow'}
              variant={isFollowing ? 'secondary' : 'primary'}
              size="sm"
              onPress={handleToggleFollow}
              style={styles.followBtn}
            />
          </View>

          {/* Name & Verification Badge */}
          <View style={{ marginTop: spacing.xs }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <AppText variant="xxl" weight="bold" color="primary">
                {organizer.name}
              </AppText>
              {organizer.verified && (
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={colors.accent}
                  style={{ marginLeft: 6 }}
                />
              )}
            </View>

            {organizer.location && (
              <View style={styles.metaRow}>
                <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
                <AppText variant="xs" color="secondary" style={{ marginLeft: 4 }}>
                  {organizer.location}
                </AppText>
              </View>
            )}
          </View>

          {/* Stats Bar */}
          <View
            style={[
              styles.statsContainer,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
                borderRadius: radius.md,
                marginVertical: spacing.md,
                paddingVertical: spacing.sm,
              },
            ]}
          >
            <View style={styles.statBox}>
              <AppText variant="lg" weight="bold" color="primary">
                {organizerEvents.length}
              </AppText>
              <AppText variant="xs" color="secondary">
                Hosted Events
              </AppText>
            </View>

            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />

            <View style={styles.statBox}>
              <AppText variant="lg" weight="bold" color="primary">
                {followerCount.toLocaleString()}
              </AppText>
              <AppText variant="xs" color="secondary">
                Followers
              </AppText>
            </View>

            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />

            <View style={styles.statBox}>
              <AppText variant="sm" weight="semibold" color="primary">
                {organizer.joinedDate}
              </AppText>
              <AppText variant="xs" color="secondary">
                Joined
              </AppText>
            </View>
          </View>

          {/* Organizer Bio */}
          <AppCard style={{ marginBottom: spacing.md }}>
            <AppText variant="sm" weight="bold" color="primary" style={{ marginBottom: spacing.xs }}>
              About Organizer
            </AppText>
            <AppText variant="sm" color="secondary" style={{ lineHeight: 22 }}>
              {organizer.bio}
            </AppText>
          </AppCard>

          {/* Social Profiles Grid */}
          <AppCard style={{ marginBottom: spacing.md }}>
            <AppText variant="sm" weight="bold" color="primary" style={{ marginBottom: spacing.sm }}>
              Connected Social Profiles
            </AppText>

            <View style={styles.socialsGrid}>
              {socials.linkedin && (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => openSocialLink(socials.linkedin)}
                  style={[
                    styles.socialChip,
                    { backgroundColor: '#0077B5', borderRadius: radius.md },
                  ]}
                >
                  <Ionicons name="logo-linkedin" size={16} color="#FFFFFF" />
                  <AppText variant="xs" weight="bold" customColor="#FFFFFF" style={{ marginLeft: 6 }}>
                    LinkedIn
                  </AppText>
                </TouchableOpacity>
              )}

              {socials.youtube && (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => openSocialLink(socials.youtube)}
                  style={[
                    styles.socialChip,
                    { backgroundColor: '#FF0000', borderRadius: radius.md },
                  ]}
                >
                  <Ionicons name="logo-youtube" size={16} color="#FFFFFF" />
                  <AppText variant="xs" weight="bold" customColor="#FFFFFF" style={{ marginLeft: 6 }}>
                    YouTube
                  </AppText>
                </TouchableOpacity>
              )}

              {socials.tiktok && (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => openSocialLink(socials.tiktok)}
                  style={[
                    styles.socialChip,
                    { backgroundColor: '#000000', borderRadius: radius.md },
                  ]}
                >
                  <Ionicons name="logo-tiktok" size={16} color="#FFFFFF" />
                  <AppText variant="xs" weight="bold" customColor="#FFFFFF" style={{ marginLeft: 6 }}>
                    TikTok
                  </AppText>
                </TouchableOpacity>
              )}

              {socials.reddit && (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => openSocialLink(socials.reddit)}
                  style={[
                    styles.socialChip,
                    { backgroundColor: '#FF4500', borderRadius: radius.md },
                  ]}
                >
                  <Ionicons name="logo-reddit" size={16} color="#FFFFFF" />
                  <AppText variant="xs" weight="bold" customColor="#FFFFFF" style={{ marginLeft: 6 }}>
                    Reddit
                  </AppText>
                </TouchableOpacity>
              )}

              {socials.x && (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => openSocialLink(socials.x)}
                  style={[
                    styles.socialChip,
                    { backgroundColor: '#1DA1F2', borderRadius: radius.md },
                  ]}
                >
                  <Ionicons name="logo-twitter" size={16} color="#FFFFFF" />
                  <AppText variant="xs" weight="bold" customColor="#FFFFFF" style={{ marginLeft: 6 }}>
                    X / Twitter
                  </AppText>
                </TouchableOpacity>
              )}

              {socials.website && (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => openSocialLink(socials.website)}
                  style={[
                    styles.socialChip,
                    { backgroundColor: colors.accent, borderRadius: radius.md },
                  ]}
                >
                  <Ionicons name="globe-outline" size={16} color="#FFFFFF" />
                  <AppText variant="xs" weight="bold" customColor="#FFFFFF" style={{ marginLeft: 6 }}>
                    Website
                  </AppText>
                </TouchableOpacity>
              )}

              {socials.github && (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => openSocialLink(socials.github)}
                  style={[
                    styles.socialChip,
                    { backgroundColor: '#24292e', borderRadius: radius.md },
                  ]}
                >
                  <Ionicons name="logo-github" size={16} color="#FFFFFF" />
                  <AppText variant="xs" weight="bold" customColor="#FFFFFF" style={{ marginLeft: 6 }}>
                    GitHub
                  </AppText>
                </TouchableOpacity>
              )}
            </View>
          </AppCard>

          {/* Events Hosted by Organizer Section */}
          <AppText
            variant="lg"
            weight="bold"
            color="primary"
            style={{ marginTop: spacing.sm, marginBottom: spacing.md }}
          >
            Events & Posts by {organizer.name} ({organizerEvents.length})
          </AppText>

          {organizerEvents.length === 0 ? (
            <AppCard style={{ alignItems: 'center', paddingVertical: spacing.lg }}>
              <Ionicons name="calendar-outline" size={40} color={colors.textMuted} />
              <AppText variant="sm" color="secondary" style={{ marginTop: spacing.xs }}>
                No events posted yet by this organizer.
              </AppText>
            </AppCard>
          ) : (
            organizerEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onPress={() => router.push({ pathname: '/event/[id]', params: { id: event.id } })}
              />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  coverContainer: {
    height: 160,
    width: '100%',
    position: 'relative',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  backButton: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: -40,
  },
  avatar: {
    width: 84,
    height: 84,
  },
  followBtn: {
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 28,
  },
  socialsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  socialChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});
