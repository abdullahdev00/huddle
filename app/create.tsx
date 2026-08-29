import React, { useState } from 'react';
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
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import {
  AppText,
  AppInput,
  AppButton,
  AppChip,
  AppCard,
  ImagePickerButton,
  PrerequisitesBuilder,
  AppDateTimePicker,
} from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { CATEGORIES, PAKISTAN_CITIES } from '../config/categories';
import { CategoryId, EventMode, CurrencyCode } from '../types/event';
import { eventsRepository } from '../data/eventsRepository';

import { MapLocationPicker } from '../components/features/MapLocationPicker';

export default function CreateEventScreen() {
  const { colors, spacing, radius } = useTheme();
  const { fullProfile } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top || 0, Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 47);

  // Wizard Step State (1, 2, 3)
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // Step 1 Form State
  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CategoryId>('hackathon');
  const [eventMode, setEventMode] = useState<EventMode>('in_person');
  const [requirements, setRequirements] = useState<string[]>([]);

  // Step 2 Form State
  const [startDate, setStartDate] = useState('2026-09-15');
  const [startTime, setStartTime] = useState('09:00');
  const [endDate, setEndDate] = useState('2026-09-17');
  const [endTime, setEndTime] = useState('17:00');
  const [city, setCity] = useState('Karachi');
  const [venueName, setVenueName] = useState('');
  const [address, setAddress] = useState('');
  const [mapUrl, setMapUrl] = useState('');
  const [selectedLat, setSelectedLat] = useState(24.8607);
  const [selectedLng, setSelectedLng] = useState(67.0011);

  // Step 3 Form State
  const [imageUrl, setImageUrl] = useState('');
  const [isFree, setIsFree] = useState(true);
  const [currency, setCurrency] = useState<CurrencyCode>('PKR');
  const [price, setPrice] = useState('0');
  const [isLimitedCapacity, setIsLimitedCapacity] = useState(true);
  const [capacity, setCapacity] = useState('100');
  const [registrationUrl, setRegistrationUrl] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [loading, setLoading] = useState(false);

  // Verification Guard: Redirect unverified organizers
  React.useEffect(() => {
    if (fullProfile?.role === 'organizer' && !fullProfile?.isVerified) {
      router.replace('/organizer-under-review');
    }
  }, [fullProfile?.role, fullProfile?.isVerified]);

  // Step Validation & Navigation
  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!title.trim() || !description.trim()) {
        Alert.alert('Required Fields Missing', 'Please enter Event Title and Description.');
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (!venueName.trim() || !address.trim()) {
        Alert.alert('Location Missing', 'Please enter Venue Name and Address.');
        return;
      }
      setCurrentStep(3);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as 1 | 2 | 3);
    } else {
      router.back();
    }
  };

  const handleSubmit = async () => {
    // Organizer Verification Guard
    if (fullProfile?.role === 'organizer' && !fullProfile?.isVerified) {
      Alert.alert(
        'Verification Required 🛡️',
        'Event Organizers must complete CNIC & Organization verification in Profile Setup before hosting events.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Verify Profile Now', onPress: () => router.push('/profile-setup' as any) },
        ]
      );
      return;
    }

    setLoading(true);
    try {
      const startIso = `${startDate}T${startTime}:00Z`;
      const endIso = `${endDate}T${endTime}:00Z`;

      await eventsRepository.createEvent({
        title,
        tagline: tagline || undefined,
        description,
        category,
        eventMode,
        location: {
          address,
          city,
          lat: selectedLat,
          lng: selectedLng,
          venueName: venueName || address,
        },
        startTime: startIso,
        endTime: endIso,
        organizerId: 'org-1',
        organizerName: 'Code for Pakistan',
        organizerVerified: true,
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
        requirements,
        isFree,
        currency: isFree ? undefined : currency,
        price: isFree ? 0 : parseFloat(price) || 0,
        capacity: isLimitedCapacity ? parseInt(capacity, 10) || 100 : undefined,
        isLimitedCapacity,
        registrationUrl: (registrationUrl || mapUrl).trim() || undefined,
        contactEmail: contactEmail.trim() || undefined,
      });

      Alert.alert(
        'Event Submitted',
        'Your event post has been submitted for approval.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (err) {
      console.error('Failed to submit event:', err);
      Alert.alert('Error', 'Could not submit event.');
    } finally {
      setLoading(false);
    }
  };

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
      {/* Header Bar */}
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
        <TouchableOpacity activeOpacity={0.8} onPress={handlePrevStep} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <AppText variant="lg" weight="bold" color="primary">
          Create Event ({currentStep}/3)
        </AppText>
        <View style={{ width: 24 }} />
      </View>

      {/* Progress Bar Indicator */}
      <View style={[styles.progressContainer, { backgroundColor: colors.surfaceElevated }]}>
        <View
          style={[
            styles.progressBar,
            {
              backgroundColor: colors.accent,
              width: `${(currentStep / 3) * 100}%`,
            },
          ]}
        />
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xxl }}>
        {/* STEP 1: Details & Prerequisites */}
        {currentStep === 1 && (
          <View>
            <AppText variant="md" weight="bold" color="accent" style={{ marginBottom: spacing.sm }}>
              Step 1: Details & Requirements
            </AppText>

            <AppInput
              label="Event Title *"
              placeholder="Enter title"
              value={title}
              onChangeText={setTitle}
            />

            <AppInput
              label="Tagline (Optional)"
              placeholder="Enter tagline"
              value={tagline}
              onChangeText={setTagline}
            />

            <AppInput
              label="Description *"
              placeholder="Enter description"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
            />

            {/* Category Chips */}
            <AppText variant="sm" weight="medium" color="secondary" style={{ marginBottom: spacing.xs }}>
              Category *
            </AppText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
              {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                <AppChip
                  key={c.id}
                  label={c.label}
                  selected={category === c.id}
                  onPress={() => setCategory(c.id)}
                  style={{ marginRight: spacing.sm }}
                />
              ))}
            </ScrollView>

            {/* Event Mode Chips */}
            <AppText variant="sm" weight="medium" color="secondary" style={{ marginBottom: spacing.xs }}>
              Event Mode *
            </AppText>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: spacing.md }}>
              {(
                [
                  { id: 'in_person', label: 'In-Person' },
                  { id: 'online', label: 'Online' },
                  { id: 'hybrid', label: 'Hybrid' },
                ] as const
              ).map((m) => (
                <TouchableOpacity
                  key={m.id}
                  activeOpacity={0.8}
                  onPress={() => setEventMode(m.id)}
                  style={[
                    styles.modeBtn,
                    {
                      backgroundColor: eventMode === m.id ? colors.accent : colors.surfaceElevated,
                      borderColor: eventMode === m.id ? colors.accent : colors.border,
                      borderRadius: radius.full,
                      paddingHorizontal: spacing.sm,
                      paddingVertical: spacing.xs + 2,
                    },
                  ]}
                >
                  <AppText
                    variant="xs"
                    weight="bold"
                    customColor={eventMode === m.id ? '#FFFFFF' : colors.textPrimary}
                  >
                    {m.label}
                  </AppText>
                </TouchableOpacity>
              ))}
            </View>

            {/* Prerequisites */}
            <PrerequisitesBuilder
              requirements={requirements}
              onChangeRequirements={setRequirements}
            />

            <AppButton
              title="Next"
              variant="primary"
              size="lg"
              onPress={handleNextStep}
              style={{ marginTop: spacing.md }}
            />
          </View>
        )}

        {/* STEP 2: Date, Time & Venue */}
        {currentStep === 2 && (
          <View>
            <AppText variant="md" weight="bold" color="accent" style={{ marginBottom: spacing.sm }}>
              Step 2: Date, Time & Venue
            </AppText>

            {/* Native Date & Time Selectors */}
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <AppDateTimePicker
                label="Start Date *"
                type="date"
                value={startDate}
                onChange={setStartDate}
              />
              <AppDateTimePicker
                label="Start Time *"
                type="time"
                value={startTime}
                onChange={setStartTime}
              />
            </View>

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <AppDateTimePicker
                label="End Date *"
                type="date"
                value={endDate}
                onChange={setEndDate}
              />
              <AppDateTimePicker
                label="End Time *"
                type="time"
                value={endTime}
                onChange={setEndTime}
              />
            </View>

            {/* City Selector */}
            <AppText variant="sm" weight="medium" color="secondary" style={{ marginBottom: spacing.xs }}>
              City *
            </AppText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
              {PAKISTAN_CITIES.filter((c) => c !== 'All Cities').map((c) => (
                <AppChip
                  key={c}
                  label={c}
                  selected={city === c}
                  onPress={() => setCity(c)}
                  style={{ marginRight: spacing.sm }}
                />
              ))}
            </ScrollView>

            <AppInput
              label="Venue Name *"
              placeholder="Enter venue name"
              value={venueName}
              onChangeText={setVenueName}
            />

            <AppInput
              label="Venue Address *"
              placeholder="Enter physical address"
              value={address}
              onChangeText={setAddress}
            />

            {/* Interactive OpenStreetMap Location Picker */}
            <MapLocationPicker
              initialLat={selectedLat}
              initialLng={selectedLng}
              onLocationSelect={(lat, lng) => {
                setSelectedLat(lat);
                setSelectedLng(lng);
              }}
            />

            <AppInput
              label="Map or Stream Link (Optional)"
              placeholder="Enter Google Maps URL or Stream link"
              value={mapUrl}
              onChangeText={setMapUrl}
            />

            <View style={{ flexDirection: 'row', gap: 10, marginTop: spacing.md }}>
              <AppButton
                title="Back"
                variant="outline"
                size="lg"
                onPress={handlePrevStep}
                style={{ flex: 1 }}
              />
              <AppButton
                title="Next"
                variant="primary"
                size="lg"
                onPress={handleNextStep}
                style={{ flex: 2 }}
              />
            </View>
          </View>
        )}

        {/* STEP 3: Media, Tickets & Submit */}
        {currentStep === 3 && (
          <View>
            <AppText variant="md" weight="bold" color="accent" style={{ marginBottom: spacing.sm }}>
              Step 3: Media & Tickets
            </AppText>

            <ImagePickerButton
              label="Cover Image"
              imageUri={imageUrl}
              onImageSelected={setImageUrl}
              onImageRemoved={() => setImageUrl('')}
            />

            {/* Ticket Price (Free vs Paid) */}
            <AppText variant="sm" weight="medium" color="secondary" style={{ marginBottom: spacing.xs }}>
              Ticket Pricing *
            </AppText>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: spacing.md }}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setIsFree(true)}
                style={[
                  styles.ticketBtn,
                  {
                    backgroundColor: isFree ? colors.accent : colors.surfaceElevated,
                    borderColor: isFree ? colors.accent : colors.border,
                    borderRadius: radius.full,
                  },
                ]}
              >
                <AppText variant="xs" weight="bold" customColor={isFree ? '#FFFFFF' : colors.textPrimary}>
                  Free Ticket
                </AppText>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setIsFree(false)}
                style={[
                  styles.ticketBtn,
                  {
                    backgroundColor: !isFree ? colors.accent : colors.surfaceElevated,
                    borderColor: !isFree ? colors.accent : colors.border,
                    borderRadius: radius.full,
                  },
                ]}
              >
                <AppText variant="xs" weight="bold" customColor={!isFree ? '#FFFFFF' : colors.textPrimary}>
                  Paid Ticket
                </AppText>
              </TouchableOpacity>
            </View>

            {!isFree && (
              <View>
                {/* Currency Selection */}
                <AppText variant="sm" weight="medium" color="secondary" style={{ marginBottom: spacing.xs }}>
                  Currency *
                </AppText>
                <View style={{ flexDirection: 'row', gap: 8, marginBottom: spacing.sm }}>
                  {(['PKR', 'USD', 'EUR', 'GBP'] as const).map((curr) => (
                    <TouchableOpacity
                      key={curr}
                      activeOpacity={0.8}
                      onPress={() => setCurrency(curr)}
                      style={[
                        styles.currBtn,
                        {
                          backgroundColor: currency === curr ? colors.accent : colors.surfaceElevated,
                          borderColor: currency === curr ? colors.accent : colors.border,
                          borderRadius: radius.full,
                        },
                      ]}
                    >
                      <AppText
                        variant="xs"
                        weight="bold"
                        customColor={currency === curr ? '#FFFFFF' : colors.textPrimary}
                      >
                        {curr}
                      </AppText>
                    </TouchableOpacity>
                  ))}
                </View>

                <AppInput
                  label="Ticket Price *"
                  placeholder="Enter price"
                  keyboardType="numeric"
                  value={price}
                  onChangeText={setPrice}
                />
              </View>
            )}

            {/* Capacity Controls */}
            <AppText variant="sm" weight="medium" color="secondary" style={{ marginBottom: spacing.xs }}>
              Seat Limit *
            </AppText>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: spacing.md }}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setIsLimitedCapacity(true)}
                style={[
                  styles.ticketBtn,
                  {
                    backgroundColor: isLimitedCapacity ? colors.accent : colors.surfaceElevated,
                    borderColor: isLimitedCapacity ? colors.accent : colors.border,
                    borderRadius: radius.full,
                  },
                ]}
              >
                <AppText variant="xs" weight="bold" customColor={isLimitedCapacity ? '#FFFFFF' : colors.textPrimary}>
                  Limited Seats
                </AppText>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setIsLimitedCapacity(false)}
                style={[
                  styles.ticketBtn,
                  {
                    backgroundColor: !isLimitedCapacity ? colors.accent : colors.surfaceElevated,
                    borderColor: !isLimitedCapacity ? colors.accent : colors.border,
                    borderRadius: radius.full,
                  },
                ]}
              >
                <AppText variant="xs" weight="bold" customColor={!isLimitedCapacity ? '#FFFFFF' : colors.textPrimary}>
                  Unlimited Seats
                </AppText>
              </TouchableOpacity>
            </View>

            {isLimitedCapacity && (
              <AppInput
                label="Maximum Seat Capacity *"
                placeholder="Enter seat limit"
                keyboardType="numeric"
                value={capacity}
                onChangeText={setCapacity}
              />
            )}

            <AppInput
              label="Registration Link (Optional)"
              placeholder="Enter registration link"
              value={registrationUrl}
              onChangeText={setRegistrationUrl}
            />

            <AppInput
              label="Organizer Contact Email (Optional)"
              placeholder="Enter contact email"
              keyboardType="email-address"
              value={contactEmail}
              onChangeText={setContactEmail}
            />

            {/* Final Summary Card Preview */}
            <AppCard style={{ marginVertical: spacing.md, backgroundColor: colors.surfaceElevated, borderRadius: radius.lg }}>
              <AppText variant="xs" weight="bold" color="accent">
                Summary Preview
              </AppText>
              <AppText variant="md" weight="bold" style={{ marginTop: 2 }}>
                {title || 'Untitled Event'}
              </AppText>
              <AppText variant="xs" color="secondary">
                {venueName || 'Venue'}, {city} • {isFree ? 'Free' : `${currency} ${price}`}
              </AppText>
              {requirements.length > 0 && (
                <AppText variant="xs" color="secondary" style={{ marginTop: 4 }}>
                  {requirements.length} Prerequisites Listed
                </AppText>
              )}
            </AppCard>

            <View style={{ flexDirection: 'row', gap: 10, marginTop: spacing.sm }}>
              <AppButton
                title="Back"
                variant="outline"
                size="lg"
                onPress={handlePrevStep}
                style={{ flex: 1 }}
              />
              <AppButton
                title="Submit"
                variant="primary"
                size="lg"
                loading={loading}
                onPress={handleSubmit}
                style={{ flex: 2 }}
              />
            </View>
          </View>
        )}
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
  progressContainer: {
    height: 4,
    width: '100%',
  },
  progressBar: {
    height: '100%',
  },
  modeBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 999,
  },
  ticketBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 999,
  },
  currBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 999,
  },
});
