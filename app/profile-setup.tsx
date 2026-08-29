import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  StatusBar,
  Platform,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { useAuth } from '../hooks/useAuth';
import { AppText, AppInput, AppButton, AppCard, CountryPickerDropdown } from '../components/ui';
import * as Location from 'expo-location';
import { userService, FullUserProfile } from '../services/userService';
import { encryptionService } from '../services/encryptionService';
import { WORLD_COUNTRIES, findCountryByIso, findCountryByQuery, CountryInfo } from '../utils/countryData';

export default function ProfileSetupScreen() {
  const { colors, spacing, radius } = useTheme();
  const { user, profile, refreshProfile } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top || 0, Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 47);

  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [fetchingExisting, setFetchingExisting] = useState<boolean>(true);
  const [selectedCountry, setSelectedCountry] = useState<CountryInfo>(WORLD_COUNTRIES[0]);

  // Form State
  const [role, setRole] = useState<'user' | 'organizer'>('user');
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [whatsapp, setWhatsapp] = useState<string>('');
  const [city, setCity] = useState<string>('Karachi');
  const [bio, setBio] = useState<string>('');

  // Social Links State
  const [linkedinUrl, setLinkedinUrl] = useState<string>('');
  const [twitterUrl, setTwitterUrl] = useState<string>('');
  const [githubUrl, setGithubUrl] = useState<string>('');
  const [websiteUrl, setWebsiteUrl] = useState<string>('');

  // Organizer Verification State
  const [cnic, setCnic] = useState<string>('');
  const [companyName, setCompanyName] = useState<string>('');
  const [designation, setDesignation] = useState<string>('');
  const [companyWebsite, setCompanyWebsite] = useState<string>('');

  const totalSteps = role === 'organizer' ? 4 : 3;

  useEffect(() => {
    loadExistingProfile();
    autoDetectLocationInBackground();
  }, [user?.uid]);

  const autoDetectLocationInBackground = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const geocode = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });

      if (geocode && geocode.length > 0) {
        const place = geocode[0];
        if (place.city || place.region) {
          setCity((prev) => (!prev || prev === 'Karachi' ? place.city || place.region || 'Karachi' : prev));
        }
        if (place.isoCountryCode) {
          const matched = findCountryByIso(place.isoCountryCode);
          setSelectedCountry(matched);
        } else if (place.country) {
          const matched = findCountryByQuery(place.country);
          setSelectedCountry(matched);
        }
      }
    } catch (err) {
      console.log('Background location detection skipped:', err);
    }
  };

  const loadExistingProfile = async () => {
    if (!user?.uid) {
      setFetchingExisting(false);
      return;
    }

    try {
      const existing = await userService.getUserProfile(user.uid);
      if (existing) {
        setRole(existing.role || 'user');
        setName(existing.name || profile.name || '');
        setPhone(existing.phone || '');
        setWhatsapp(existing.whatsapp || '');
        if (existing.country) {
          setSelectedCountry(findCountryByQuery(existing.country));
        }
        setBio(existing.bio || '');
        setLinkedinUrl(existing.linkedinUrl || '');
        setTwitterUrl(existing.twitterUrl || '');
        setGithubUrl(existing.githubUrl || '');
        setWebsiteUrl(existing.websiteUrl || '');
        setCnic(existing.cnic || '');
        setCompanyName(existing.companyName || '');
        setDesignation(existing.designation || '');
        setCompanyWebsite(existing.companyWebsite || '');
      } else {
        setName(profile.name || '');
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setFetchingExisting(false);
    }
  };

  // CNIC Auto Format XXXXX-XXXXXXX-X
  const handleCnicChange = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    let formatted = cleaned;
    if (cleaned.length > 5 && cleaned.length <= 12) {
      formatted = `${cleaned.slice(0, 5)}-${cleaned.slice(5)}`;
    } else if (cleaned.length > 12) {
      formatted = `${cleaned.slice(0, 5)}-${cleaned.slice(5, 12)}-${cleaned.slice(12, 13)}`;
    }
    setCnic(formatted);
  };



  const handleNext = () => {
    if (step === 1 && !role) {
      Alert.alert('Selection Required', 'Please select whether you are an Attendee or Event Organizer.');
      return;
    }

    if (step === 2) {
      if (!name.trim()) {
        Alert.alert('Required Field', 'Please enter your full name.');
        return;
      }
      if (!phone.trim()) {
        Alert.alert('Required Field', 'Please enter your phone number.');
        return;
      }
    }

    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      handleSaveProfile();
    }
  };

  const handleSaveProfile = async () => {
    if (!user?.uid) {
      Alert.alert('Authentication Error', 'Please log in to complete your profile.');
      return;
    }

    setLoading(true);
    try {
      const formattedPhone = phone.trim().startsWith('+') ? phone.trim() : `${selectedCountry.code} ${phone.trim()}`;
      const formattedWhatsapp = whatsapp.trim()
        ? whatsapp.trim().startsWith('+')
          ? whatsapp.trim()
          : `${selectedCountry.code} ${whatsapp.trim()}`
        : formattedPhone;

      const isOrganizerRole = role === 'organizer';
      const payload: FullUserProfile = {
        uid: user.uid,
        email: user.email || '',
        name: name.trim(),
        role,
        phone: formattedPhone,
        whatsapp: formattedWhatsapp,
        country: selectedCountry.name,
        countryCode: selectedCountry.code,
        city: city.trim(),
        bio: bio.trim(),
        avatarUrl: profile.avatarUrl,
        linkedinUrl: linkedinUrl.trim(),
        twitterUrl: twitterUrl.trim(),
        githubUrl: githubUrl.trim(),
        websiteUrl: websiteUrl.trim(),
        cnic: cnic.trim(),
        companyName: companyName.trim(),
        designation: designation.trim(),
        companyWebsite: companyWebsite.trim(),
        isVerified: isOrganizerRole ? false : true, // Organizers require admin review
      };

      await userService.saveUserProfile(payload);
      await refreshProfile();

      if (isOrganizerRole) {
        router.replace('/organizer-under-review');
      } else {
        Alert.alert('Profile Saved!', 'Your profile details have been successfully saved.', [
          {
            text: 'OK',
            onPress: () => router.replace('/(tabs)/profile'),
          },
        ]);
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to save profile.');
    } finally {
      setLoading(false);
    }
  };

  if (fetchingExisting) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.brandPrimary} />
        <AppText variant="sm" color="secondary" style={{ marginTop: spacing.md }}>
          Loading profile settings...
        </AppText>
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
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientEnd]}
        style={styles.gradientContainer}
      >
        {/* Top Header Bar */}
        <View style={styles.topHeader}>
          <TouchableOpacity onPress={() => (step > 1 ? setStep(step - 1) : router.back())} style={styles.iconBtn}>
            <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
          </TouchableOpacity>

          <AppText variant="md" weight="bold">
            Profile Setup
          </AppText>

          <View style={styles.stepBadge}>
            <AppText variant="xs" weight="bold" customColor={colors.brandPrimary}>
              {step}/{totalSteps}
            </AppText>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${(step / totalSteps) * 100}%`,
                backgroundColor: colors.brandPrimary,
              },
            ]}
          />
        </View>

        {/* Keyboard Avoiding Wrapper */}
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
          <ScrollView
            contentContainerStyle={[styles.scrollContent, { paddingHorizontal: spacing.lg, paddingBottom: 160 }]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
          {/* STEP 1: Account Role Selection */}
          {step === 1 && (
            <View style={styles.stepBox}>
              <View style={styles.titleWithInfoRow}>
                <AppText variant="xl" weight="bold">
                  Select Role
                </AppText>
                <TouchableOpacity
                  onPress={() =>
                    Alert.alert('Role Information', 'Attendees discover & join events. Organizers can host & manage events.')
                  }
                  style={{ marginLeft: 6 }}
                >
                  <Ionicons name="information-circle-outline" size={18} color={colors.textMuted} />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setRole('user')}
                style={[
                  styles.roleCard,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: role === 'user' ? colors.brandPrimary : colors.border,
                    borderWidth: role === 'user' ? 2 : 1,
                  },
                ]}
              >
                <View style={[styles.roleIconCircle, { backgroundColor: colors.brandLight }]}>
                  <Ionicons name="person" size={24} color={colors.brandPrimary} />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <AppText variant="md" weight="bold">
                    Community Member
                  </AppText>
                  <AppText variant="xs" color="secondary" style={{ marginTop: 2 }}>
                    Discover & join tech events
                  </AppText>
                </View>
                {role === 'user' && <Ionicons name="checkmark-circle" size={22} color={colors.brandPrimary} />}
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setRole('organizer')}
                style={[
                  styles.roleCard,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: role === 'organizer' ? colors.brandPrimary : colors.border,
                    borderWidth: role === 'organizer' ? 2 : 1,
                  },
                ]}
              >
                <View style={[styles.roleIconCircle, { backgroundColor: '#8B5CF622' }]}>
                  <Ionicons name="business" size={24} color="#8B5CF6" />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <AppText variant="md" weight="bold">
                    Event Organizer
                  </AppText>
                  <AppText variant="xs" color="secondary" style={{ marginTop: 2 }}>
                    Host & manage tech events
                  </AppText>
                </View>
                {role === 'organizer' && <Ionicons name="checkmark-circle" size={22} color={colors.brandPrimary} />}
              </TouchableOpacity>
            </View>
          )}

          {/* STEP 2: Personal Details & Contact */}
          {step === 2 && (
            <View style={styles.stepBox}>
              <AppText variant="xl" weight="bold" style={{ marginBottom: 16 }}>
                Personal Info
              </AppText>

              {/* Country Picker Dropdown matching AppInput styling */}
              <CountryPickerDropdown
                label="Country Code"
                selectedCountry={selectedCountry}
                onSelectCountry={setSelectedCountry}
              />

              <AppInput
                label="Full Name *"
                placeholder="Name"
                value={name}
                onChangeText={setName}
                leftIcon={<Ionicons name="person-outline" size={18} color={colors.textMuted} />}
              />

              <AppInput
                label={`Phone Number (${selectedCountry.code}) *`}
                placeholder="300 1234567"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                leftIcon={<Ionicons name="call-outline" size={18} color={colors.textMuted} />}
              />

              <AppInput
                label={`WhatsApp Number (${selectedCountry.code})`}
                placeholder="300 1234567"
                value={whatsapp}
                onChangeText={setWhatsapp}
                keyboardType="phone-pad"
                leftIcon={<Ionicons name="logo-whatsapp" size={18} color="#25D366" />}
              />

              <AppInput
                label="City / Location *"
                placeholder="City"
                value={city}
                onChangeText={setCity}
                leftIcon={<Ionicons name="location-outline" size={18} color={colors.textMuted} />}
              />

              <AppInput
                label="Bio / Tagline"
                placeholder="Short bio"
                value={bio}
                onChangeText={setBio}
                multiline
                numberOfLines={2}
                leftIcon={<Ionicons name="information-circle-outline" size={18} color={colors.textMuted} />}
              />
            </View>
          )}

          {/* STEP 3: Social Connections */}
          {step === 3 && (
            <View style={styles.stepBox}>
              <AppText variant="xl" weight="bold" style={{ marginBottom: 16 }}>
                Social Links
              </AppText>

              <AppInput
                label="LinkedIn"
                placeholder="linkedin.com/in/username"
                value={linkedinUrl}
                onChangeText={setLinkedinUrl}
                leftIcon={<Ionicons name="logo-linkedin" size={18} color="#0A66C2" />}
              />

              <AppInput
                label="Twitter / X"
                placeholder="twitter.com/username"
                value={twitterUrl}
                onChangeText={setTwitterUrl}
                leftIcon={<Ionicons name="logo-twitter" size={18} color="#1DA1F2" />}
              />

              <AppInput
                label="GitHub"
                placeholder="github.com/username"
                value={githubUrl}
                onChangeText={setGithubUrl}
                leftIcon={<Ionicons name="logo-github" size={18} color={colors.textPrimary} />}
              />

              <AppInput
                label="Website"
                placeholder="portfolio.com"
                value={websiteUrl}
                onChangeText={setWebsiteUrl}
                leftIcon={<Ionicons name="globe-outline" size={18} color={colors.textMuted} />}
              />
            </View>
          )}

          {/* STEP 4: Organizer Verification Details */}
          {step === 4 && role === 'organizer' && (
            <View style={styles.stepBox}>
              <View style={styles.titleWithInfoRow}>
                <AppText variant="xl" weight="bold">
                  Organizer Details
                </AppText>
                <TouchableOpacity
                  onPress={() => Alert.alert('Verification', 'CNIC & Company info are encrypted for security.')}
                  style={{ marginLeft: 6 }}
                >
                  <Ionicons name="shield-checkmark-outline" size={18} color={colors.brandPrimary} />
                </TouchableOpacity>
              </View>

              <AppInput
                label="CNIC Number *"
                placeholder="42101-1234567-1"
                value={cnic}
                onChangeText={handleCnicChange}
                keyboardType="numeric"
                maxLength={15}
                leftIcon={<Ionicons name="card-outline" size={18} color={colors.brandPrimary} />}
                rightIcon={
                  <TouchableOpacity onPress={() => Alert.alert('CNIC Privacy', 'Your CNIC is AES-encrypted.')}>
                    <Ionicons name="information-circle-outline" size={18} color={colors.textMuted} />
                  </TouchableOpacity>
                }
              />

              <AppInput
                label="Organization *"
                placeholder="Company Name"
                value={companyName}
                onChangeText={setCompanyName}
                leftIcon={<Ionicons name="business-outline" size={18} color={colors.textMuted} />}
              />

              <AppInput
                label="Designation"
                placeholder="Role / Title"
                value={designation}
                onChangeText={setDesignation}
                leftIcon={<Ionicons name="briefcase-outline" size={18} color={colors.textMuted} />}
              />

              <AppInput
                label="Company Website"
                placeholder="company.org"
                value={companyWebsite}
                onChangeText={setCompanyWebsite}
                leftIcon={<Ionicons name="link-outline" size={18} color={colors.textMuted} />}
              />
            </View>
          )}

          {/* Action Buttons Row */}
          <View style={styles.actionRow}>
            {step > 1 && (
              <AppButton
                title="Back"
                variant="outline"
                size="lg"
                onPress={() => setStep(step - 1)}
                style={{ flex: 1, marginRight: 8 }}
              />
            )}
            <AppButton
              title={step === totalSteps ? (loading ? 'Saving...' : 'Complete') : 'Next'}
              variant="primary"
              size="lg"
              loading={loading}
              disabled={loading}
              onPress={handleNext}
              style={{ flex: step > 1 ? 2 : 1, backgroundColor: colors.brandPrimary, borderRadius: radius.full }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  gradientContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 90, 54, 0.15)',
  },
  countryChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  autoLocBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 90, 54, 0.12)',
  },
  progressTrack: {
    height: 4,
    width: '100%',
  },
  progressFill: {
    height: '100%',
  },
  encBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    marginTop: 12,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  infoIconBtn: {
    marginLeft: 6,
    padding: 2,
  },
  titleWithInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  scrollContent: {
    paddingVertical: 24,
  },
  stepBox: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 18,
    marginBottom: 14,
  },
  roleIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    marginTop: 24,
    maxWidth: 440,
    width: '100%',
    alignSelf: 'center',
  },
});
