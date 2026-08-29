import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { EventItem } from '../../types/event';
import { useTheme } from '../../theme';
import { AppCard, AppText, AppButton } from '../ui';
import { eventsRepository } from '../../data/eventsRepository';

export interface EventCardProps {
  event: EventItem;
  onPress?: () => void;
  userId?: string;
  compact?: boolean;
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  onPress,
  userId = 'usr-1',
  compact = false,
}) => {
  const { colors, spacing, radius } = useTheme();
  const router = useRouter();

  const initialIsRSVPed = event.attendeeIds.includes(userId);
  const [isRSVPed, setIsRSVPed] = useState(initialIsRSVPed);
  const [rsvpCount, setRsvpCount] = useState(event.rsvpCount);

  const handleRSVP = async () => {
    // Optimistic UI Update
    const prevRSVP = isRSVPed;
    const prevCount = rsvpCount;

    setIsRSVPed(!prevRSVP);
    setRsvpCount(prevRSVP ? Math.max(0, prevCount - 1) : prevCount + 1);

    try {
      const res = await eventsRepository.toggleRSVP(event.id, userId);
      if (res.success) {
        setIsRSVPed(res.isRSVPed);
        setRsvpCount(res.count);
      }
    } catch {
      // Revert on error
      setIsRSVPed(prevRSVP);
      setRsvpCount(prevCount);
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  if (compact) {
    return (
      <AppCard onPress={onPress} noPadding style={{ marginBottom: spacing.xs, padding: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          {/* Left Square Cover Image */}
          <View style={{ width: 84, height: 84, borderRadius: 12, overflow: 'hidden', position: 'relative' }}>
            <Image source={{ uri: event.imageUrl }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
            <View
              style={{
                position: 'absolute',
                top: 4,
                left: 4,
                backgroundColor: colors.accent,
                borderRadius: 4,
                paddingHorizontal: 5,
                paddingVertical: 1,
              }}
            >
              <AppText variant="xs" weight="bold" customColor="#FFFFFF" style={{ fontSize: 9 }}>
                {event.category.toUpperCase()}
              </AppText>
            </View>
          </View>

          {/* Right Text Column */}
          <View style={{ flex: 1, justifyContent: 'space-between', height: 84 }}>
            <View>
              <AppText variant="xs" weight="semibold" color="accent">
                {formatDate(event.startTime)} • {event.isFree !== false ? 'FREE' : `${event.currency || 'PKR'} ${event.price}`}
              </AppText>
              <AppText variant="sm" weight="bold" numberOfLines={1} style={{ marginTop: 2 }}>
                {event.title}
              </AppText>
              {!!event.tagline && (
                <AppText variant="xs" color="secondary" numberOfLines={1} style={{ marginTop: 1 }}>
                  {event.tagline}
                </AppText>
              )}
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="location-outline" size={12} color={colors.textSecondary} />
                <AppText variant="xs" color="secondary" style={{ marginLeft: 2 }}>
                  {event.location.city}
                </AppText>
              </View>

              <AppButton
                title={isRSVPed ? 'RSVPed' : 'RSVP'}
                variant={isRSVPed ? 'secondary' : 'primary'}
                size="sm"
                onPress={handleRSVP}
                style={{ paddingHorizontal: 10, paddingVertical: 4, height: 26 }}
              />
            </View>
          </View>
        </View>
      </AppCard>
    );
  }

  return (
    <AppCard
      elevated={event.isFeatured}
      onPress={onPress}
      noPadding
      style={{ marginBottom: spacing.md }}
    >
      {/* Hero Image Container */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: event.imageUrl }}
          style={styles.image}
          contentFit="cover"
          transition={300}
        />
        <View
          style={[
            styles.categoryBadge,
            {
              backgroundColor: colors.accent,
              borderRadius: radius.sm,
              paddingHorizontal: spacing.sm,
              paddingVertical: spacing.xs / 2,
            },
          ]}
        >
          <AppText variant="xs" weight="bold" customColor="#FFFFFF">
            {event.category.toUpperCase()}
          </AppText>
        </View>

        {event.isFeatured && (
          <View
            style={[
              styles.featuredBadge,
              {
                backgroundColor: colors.warning,
                borderRadius: radius.sm,
                paddingHorizontal: spacing.sm,
                paddingVertical: spacing.xs / 2,
              },
            ]}
          >
            <AppText variant="xs" weight="bold" customColor="#111827">
              FEATURED
            </AppText>
          </View>
        )}
      </View>

      {/* Card Content Body */}
      <View style={{ padding: spacing.md }}>
        <View style={styles.headerRow}>
          <AppText variant="xs" weight="semibold" color="accent">
            {formatDate(event.startTime)} • {event.isFree !== false ? 'FREE' : `${event.currency || 'PKR'} ${event.price}`}
          </AppText>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={12} color={colors.textSecondary} />
            <AppText
              variant="xs"
              color="secondary"
              style={{ marginLeft: 2 }}
            >
              {event.location.city} {event.eventMode ? `(${event.eventMode.replace('_', '-')})` : ''}
            </AppText>
          </View>
        </View>

        <AppText
          variant="lg"
          weight="bold"
          numberOfLines={2}
          style={{ marginTop: spacing.xs, marginBottom: 2 }}
        >
          {event.title}
        </AppText>

        {event.tagline ? (
          <AppText
            variant="xs"
            weight="medium"
            color="accent"
            numberOfLines={1}
            style={{ marginBottom: spacing.xs }}
          >
            {event.tagline}
          </AppText>
        ) : null}

        <AppText
          variant="sm"
          color="secondary"
          numberOfLines={2}
          style={{ marginBottom: spacing.sm }}
        >
          {event.description}
        </AppText>

        {/* Footer Meta Row */}
        <View style={styles.footerRow}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={(e) => {
              e.stopPropagation();
              router.push({ pathname: '/organizer/[id]', params: { id: event.organizerId } });
            }}
            style={styles.organizerRow}
          >
            <Ionicons
              name={event.organizerVerified ? 'checkmark-circle' : 'person-circle-outline'}
              size={16}
              color={event.organizerVerified ? colors.accent : colors.textMuted}
            />
            <AppText
              variant="xs"
              weight="medium"
              color="secondary"
              style={{ marginLeft: 4 }}
            >
              {event.organizerName}
            </AppText>
          </TouchableOpacity>

          <View style={styles.rsvpActionGroup}>
            <View style={styles.attendeeCounter}>
              <Ionicons name="people-outline" size={14} color={colors.textSecondary} />
              <AppText variant="xs" weight="semibold" color="secondary" style={{ marginLeft: 4 }}>
                {rsvpCount}
              </AppText>
            </View>

            <AppButton
              title={isRSVPed ? 'RSVPed' : 'RSVP'}
              variant={isRSVPed ? 'secondary' : 'primary'}
              size="sm"
              onPress={handleRSVP}
              leftIcon={
                <Ionicons
                  name={isRSVPed ? 'checkmark' : 'add'}
                  size={14}
                  color={isRSVPed ? colors.textPrimary : '#FFFFFF'}
                />
              }
            />
          </View>
        </View>
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  imageContainer: {
    height: 180,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  categoryBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
  },
  featuredBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  organizerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rsvpActionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  attendeeCounter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
});
