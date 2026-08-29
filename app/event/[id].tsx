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
import { useAuth } from '../../context/AuthContext';
import { EventItem } from '../../types/event';
import { eventsRepository } from '../../data/eventsRepository';
import { AppText, AppButton, AppCard, Skeleton } from '../../components/ui';

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { colors, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top || 0, Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 47);

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRSVPed, setIsRSVPed] = useState(false);
  const [rsvpCount, setRsvpCount] = useState(0);
  const [isSaved, setIsSaved] = useState(false);

  const currentUserId = user?.uid || 'usr-1';

  useEffect(() => {
    if (id) {
      eventsRepository.getEventById(id).then(async (res) => {
        if (res) {
          setEvent(res);
          setIsRSVPed(res.attendeeIds.includes(currentUserId));
          setRsvpCount(res.rsvpCount);
          const savedState = await eventsRepository.isEventSaved(res.id, currentUserId);
          setIsSaved(savedState);
        }
        setLoading(false);
      });
    }
  }, [id, currentUserId]);

  const handleRSVP = async () => {
    if (!event) return;
    const prevRSVP = isRSVPed;
    const prevCount = rsvpCount;

    setIsRSVPed(!prevRSVP);
    setRsvpCount(prevRSVP ? prevCount - 1 : prevCount + 1);

    try {
      const res = await eventsRepository.toggleRSVP(event.id, currentUserId);
      if (res.success) {
        setIsRSVPed(res.isRSVPed);
        setRsvpCount(res.count);
      }
    } catch {
      setIsRSVPed(prevRSVP);
      setRsvpCount(prevCount);
    }
  };

  const handleToggleSave = async () => {
    if (!event) return;
    const nextSavedState = !isSaved;
    setIsSaved(nextSavedState);
    const updatedState = await eventsRepository.toggleSaveEvent(event.id, currentUserId);
    setIsSaved(updatedState);
  };

  const openDirections = () => {
    if (!event) return;
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${event.location.venueName}, ${event.location.address}, ${event.location.city}`
    )}`;
    Linking.openURL(url);
  };

  if (loading) {
    return (
      <View style={[styles.safeArea, { backgroundColor: colors.bg, paddingTop: topPadding }]}>
        <Skeleton height={260} />
        <View style={{ padding: spacing.md }}>
          <Skeleton height={32} style={{ marginBottom: spacing.sm }} />
          <Skeleton height={20} width="60%" style={{ marginBottom: spacing.md }} />
          <Skeleton height={100} />
        </View>
      </View>
    );
  }

  if (!event) {
    return (
      <View
        style={[
          styles.safeArea,
          { backgroundColor: colors.bg, justifyContent: 'center', alignItems: 'center', paddingTop: topPadding },
        ]}
      >
        <AppText variant="lg" weight="bold">
          Event Not Found
        </AppText>
        <AppButton title="Go Back" onPress={() => router.back()} style={{ marginTop: spacing.md }} />
      </View>
    );
  }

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
        {/* Hero Image */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: event.imageUrl }} style={styles.image} contentFit="cover" />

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

          {/* Floating Save / Bookmark Button */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleToggleSave}
            style={[
              styles.saveButton,
              {
                backgroundColor: colors.overlay,
                borderRadius: radius.full,
              },
            ]}
          >
            <Ionicons
              name={isSaved ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={isSaved ? colors.brandPrimary : '#FFFFFF'}
            />
          </TouchableOpacity>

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
        </View>

        {/* Content Details Body */}
        <View style={{ padding: spacing.md }}>
          <AppText variant="xl" weight="bold" style={{ marginBottom: 4, lineHeight: 28 }}>
            {event.title}
          </AppText>

          {event.tagline ? (
            <AppText variant="sm" weight="medium" color="accent" style={{ marginBottom: spacing.xs }}>
              {event.tagline}
            </AppText>
          ) : null}

          {/* Organizer Header */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push({ pathname: '/organizer/[id]', params: { id: event.organizerId } })}
            style={styles.organizerRow}
          >
            <Image
              source={{ uri: event.organizerAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' }}
              style={[styles.avatar, { borderRadius: radius.full }]}
            />
            <View style={{ marginLeft: spacing.sm, flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <AppText variant="md" weight="semibold">
                  {event.organizerName}
                </AppText>
                {event.organizerVerified && (
                  <Ionicons name="checkmark-circle" size={16} color={colors.accent} style={{ marginLeft: 4 }} />
                )}
              </View>
              <AppText variant="xs" color="secondary">
                Verified Event Organizer • Tap to View Profile
              </AppText>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          {/* Date & Location Info Card */}
          <AppCard style={{ marginVertical: spacing.md }}>
            <View style={styles.infoRow}>
              <Ionicons name="calendar-outline" size={20} color={colors.accent} />
              <View style={{ marginLeft: spacing.sm }}>
                <AppText variant="sm" weight="semibold">
                  {new Date(event.startTime).toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </AppText>
                <AppText variant="xs" color="secondary">
                  {new Date(event.startTime).toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </AppText>
              </View>
            </View>

            <View
              style={[
                styles.infoRow,
                { marginTop: spacing.md, borderTopColor: colors.border, borderTopWidth: 1, paddingTop: spacing.md },
              ]}
            >
              <Ionicons name="location-outline" size={20} color={colors.accent} />
              <View style={{ marginLeft: spacing.sm, flex: 1 }}>
                <AppText variant="sm" weight="semibold">
                  {event.location.venueName}
                </AppText>
                <AppText variant="xs" color="secondary">
                  {event.location.address}, {event.location.city}
                </AppText>
              </View>
              <TouchableOpacity onPress={openDirections}>
                <AppText variant="xs" weight="bold" color="accent">
                  Directions
                </AppText>
              </TouchableOpacity>
            </View>

            {/* Ticket Price & Capacity Meta Row */}
            <View
              style={[
                styles.infoRow,
                { marginTop: spacing.md, borderTopColor: colors.border, borderTopWidth: 1, paddingTop: spacing.md },
              ]}
            >
              <Ionicons name="ticket-outline" size={20} color={colors.accent} />
              <View style={{ marginLeft: spacing.sm, flex: 1 }}>
                <AppText variant="sm" weight="semibold">
                  {event.isFree !== false ? 'Free Ticket' : `${event.currency || 'PKR'} ${event.price}`}
                </AppText>
                <AppText variant="xs" color="secondary">
                  {event.isLimitedCapacity !== false && event.capacity
                    ? `Limited Seats (${event.capacity} Max Seats)`
                    : 'Unlimited Open Capacity'}
                </AppText>
              </View>
            </View>
          </AppCard>

          {/* Mini OpenStreetMap Venue Map */}
          {Platform.OS === 'web' && (
            <View
              style={{
                height: 160,
                borderRadius: radius.md,
                overflow: 'hidden',
                marginBottom: spacing.md,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <iframe
                title="Venue Location Preview"
                srcDoc={`
                  <!DOCTYPE html>
                  <html>
                    <head>
                      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
                      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
                      <style>html, body, #map { height: 100%; margin: 0; padding: 0; background: #111827; }</style>
                    </head>
                    <body>
                      <div id="map"></div>
                      <script>
                        var map = L.map('map', { zoomControl: false, dragging: true }).setView([${event.location.lat}, ${event.location.lng}], 14);
                        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { maxZoom: 19 }).addTo(map);
                        L.marker([${event.location.lat}, ${event.location.lng}]).addTo(map).bindPopup("<b>${event.location.venueName.replace(/"/g, '')}</b>").openPopup();
                      </script>
                    </body>
                  </html>
                `}
                style={{ width: '100%', height: '100%', border: 'none' }}
              />
            </View>
          )}

          {/* About Section */}
          <AppText variant="lg" weight="bold" style={{ marginBottom: spacing.xs }}>
            About Event
          </AppText>
          <AppText variant="md" color="secondary" style={{ lineHeight: 24 }}>
            {event.description}
          </AppText>

          {/* Event Prerequisites / Requirements List */}
          {event.requirements && event.requirements.length > 0 && (
            <AppCard style={{ marginVertical: spacing.md }}>
              <AppText variant="sm" weight="bold" color="primary" style={{ marginBottom: spacing.xs }}>
                Event Prerequisites & Requirements
              </AppText>
              {event.requirements.map((req, idx) => (
                <View key={idx} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                  <Ionicons name="checkmark-circle-outline" size={16} color={colors.accent} />
                  <AppText variant="sm" color="secondary" style={{ marginLeft: 6, flex: 1 }}>
                    {req}
                  </AppText>
                </View>
              ))}
            </AppCard>
          )}

          {/* RSVP Count & CTA Footer */}
          <View style={{ marginTop: spacing.xl }}>
            {event.registrationUrl ? (
              <AppButton
                title="Register on External Website"
                variant="primary"
                size="lg"
                fullWidth
                onPress={() => Linking.openURL(event.registrationUrl!)}
                style={{ marginBottom: spacing.sm }}
              />
            ) : null}

            <AppButton
              title={isRSVPed ? 'You are Attending (RSVPed)' : `RSVP to Event (${rsvpCount} Attending)`}
              variant={isRSVPed ? 'secondary' : 'primary'}
              size="lg"
              fullWidth
              onPress={handleRSVP}
              leftIcon={
                <Ionicons
                  name={isRSVPed ? 'checkmark-circle' : 'add-circle'}
                  size={20}
                  color={isRSVPed ? colors.textPrimary : '#FFFFFF'}
                />
              }
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  imageContainer: {
    height: 240,
    width: '100%',
    position: 'relative',
  },
  image: {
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
  saveButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryBadge: {
    position: 'absolute',
    bottom: 16,
    left: 16,
  },
  organizerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  avatar: {
    width: 44,
    height: 44,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
