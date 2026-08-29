import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  StatusBar,
  Platform,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LottieView from 'lottie-react-native';
import { useTheme } from '../theme';
import { useAuth } from '../hooks/useAuth';
import { AppText, AppButton } from '../components/ui';

export default function OrganizerUnderReviewScreen() {
  const { colors, spacing, radius } = useTheme();
  const { fullProfile, refreshProfile } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top || 0, Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 47);

  const [checking, setChecking] = useState(false);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);

  const handleCheckStatus = async () => {
    setChecking(true);
    try {
      await refreshProfile();
      if (fullProfile?.isVerified) {
        Alert.alert('Congratulations! 🎉', 'Your Organizer account has been verified! You can now create and host events.', [
          { text: 'Create Event', onPress: () => router.replace('/create') },
          { text: 'Go to Home', onPress: () => router.replace('/(tabs)') },
        ]);
      } else {
        Alert.alert('Still Under Review ⏳', 'Your application is being processed by our team. Check back shortly.');
      }
    } catch (err) {
      console.error('Failed to refresh status:', err);
    } finally {
      setChecking(false);
    }
  };

  return (
    <View style={[styles.safeArea, { backgroundColor: colors.bg, paddingTop: topPadding }]}>
      <LinearGradient colors={[colors.gradientStart, colors.gradientEnd]} style={styles.gradientContainer}>
        {/* Header */}
        <View style={styles.topHeader}>
          <TouchableOpacity onPress={() => router.replace('/(tabs)')} style={styles.iconBtn}>
            <Ionicons name="home-outline" size={22} color={colors.textPrimary} />
          </TouchableOpacity>
          <AppText variant="md" weight="bold">
            Application Status
          </AppText>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.mainContainer}>
          {/* Lottie Animation */}
          <View style={styles.animationWrapper}>
            <LottieView
              source={require('../assets/animations/organizer_application_under_review.json')}
              autoPlay
              loop
              resizeMode="contain"
              style={styles.lottie}
            />
          </View>

          {/* Title, Subtitle & Status Pill matching Image 1 */}
          <View style={styles.textCenterBox}>
            <AppText variant="xl" weight="bold" align="center">
              Application under review
            </AppText>

            <AppText
              variant="sm"
              color="secondary"
              align="center"
              style={{ marginTop: 8, paddingHorizontal: 16, lineHeight: 20 }}
            >
              We’re reviewing your organizer application. We’ll notify you as soon as there’s an update.
            </AppText>

            <View style={[styles.statusPill, { backgroundColor: colors.brandLight, marginTop: 16 }]}>
              <View style={[styles.statusDot, { backgroundColor: colors.brandPrimary }]} />
              <AppText variant="xs" weight="semibold" customColor={colors.brandPrimary}>
                Review in progress
              </AppText>
            </View>
          </View>

          {/* Bottom Action Buttons */}
          <View style={styles.bottomActionsBox}>
            <AppButton
              title={checking ? 'Checking...' : 'Check Status'}
              variant="primary"
              size="lg"
              loading={checking}
              disabled={checking}
              onPress={handleCheckStatus}
              style={{ backgroundColor: colors.brandPrimary, borderRadius: radius.full }}
            />

            <AppButton
              title="View Details"
              variant="outline"
              size="lg"
              onPress={() => setDetailsModalVisible(true)}
              style={{ borderRadius: radius.full, marginTop: 10 }}
            />
          </View>
        </View>

        {/* Bottom Sheet Modal for Details */}
        <Modal
          visible={detailsModalVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setDetailsModalVisible(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => setDetailsModalVisible(false)}
            style={styles.modalOverlay}
          >
            <TouchableOpacity activeOpacity={1} style={[styles.modalSheet, { backgroundColor: colors.surface }]}>
              <View style={[styles.sheetHeader, { borderBottomColor: colors.border }]}>
                <AppText variant="md" weight="bold">
                  Application Details
                </AppText>
                <TouchableOpacity onPress={() => setDetailsModalVisible(false)} style={styles.closeBtn}>
                  <Ionicons name="close" size={22} color={colors.textPrimary} />
                </TouchableOpacity>
              </View>

              <ScrollView style={{ paddingVertical: 16 }}>
                <View style={styles.detailRow}>
                  <Ionicons name="person-circle-outline" size={20} color={colors.brandPrimary} />
                  <View style={{ marginLeft: 12, flex: 1 }}>
                    <AppText variant="xs" color="secondary">
                      Applicant Name
                    </AppText>
                    <AppText variant="sm" weight="bold">
                      {fullProfile?.name || 'Organizer Candidate'}
                    </AppText>
                  </View>
                </View>

                {!!fullProfile?.companyName && (
                  <View style={[styles.detailRow, { marginTop: 16 }]}>
                    <Ionicons name="business-outline" size={20} color="#8B5CF6" />
                    <View style={{ marginLeft: 12, flex: 1 }}>
                      <AppText variant="xs" color="secondary">
                        Organization
                      </AppText>
                      <AppText variant="sm" weight="bold">
                        {fullProfile.companyName}
                      </AppText>
                    </View>
                  </View>
                )}

                {!!fullProfile?.designation && (
                  <View style={[styles.detailRow, { marginTop: 16 }]}>
                    <Ionicons name="briefcase-outline" size={20} color={colors.textMuted} />
                    <View style={{ marginLeft: 12, flex: 1 }}>
                      <AppText variant="xs" color="secondary">
                        Role / Designation
                      </AppText>
                      <AppText variant="sm" weight="bold">
                        {fullProfile.designation}
                      </AppText>
                    </View>
                  </View>
                )}

                <View style={[styles.detailRow, { marginTop: 16 }]}>
                  <Ionicons name="shield-checkmark-outline" size={20} color="#10B981" />
                  <View style={{ marginLeft: 12, flex: 1 }}>
                    <AppText variant="xs" color="secondary">
                      Verification Status
                    </AppText>
                    <AppText variant="sm" weight="semibold" customColor="#F59E0B">
                      AES Encrypted & Pending Review
                    </AppText>
                  </View>
                </View>
              </ScrollView>

              <AppButton
                title="Close"
                variant="outline"
                size="lg"
                onPress={() => setDetailsModalVisible(false)}
                style={{ marginTop: 12, borderRadius: radius.full }}
              />
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>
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
  mainContainer: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    paddingBottom: 40,
    paddingTop: 10,
  },
  animationWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  lottie: {
    width: 250,
    height: 250,
  },
  textCenterBox: {
    alignItems: 'center',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  bottomActionsBox: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    marginTop: 20,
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
    maxHeight: '60%',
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
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
