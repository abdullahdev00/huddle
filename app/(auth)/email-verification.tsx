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
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { AppText, AppButton } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/authService';

export default function EmailVerificationScreen() {
  const { colors, spacing, radius } = useTheme();
  const router = useRouter();
  const { user, refreshProfile, logout } = useAuth();
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top || 0, Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 47);

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [timer, setTimer] = useState(30);
  const [error, setError] = useState('');

  useEffect(() => {
    let interval: any;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleCheckStatus = async () => {
    setError('');
    setLoading(true);

    try {
      const isVerified = await authService.checkVerificationStatus();
      if (isVerified) {
        await refreshProfile();
        Alert.alert(
          'Email Verified',
          'Your email address has been verified successfully! Welcome to Huddle.',
          [
            {
              text: 'Continue to Huddle',
              onPress: () => router.replace('/(tabs)'),
            },
          ]
        );
        router.replace('/(tabs)');
      } else {
        setError(
          'Email not verified yet. Please check your inbox, click the verification link sent by Firebase, then tap this button.'
        );
      }
    } catch (err: any) {
      setError('Could not verify status. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendLink = async () => {
    if (timer > 0) return;
    setResending(true);
    setError('');

    try {
      await authService.sendVerificationLink();
      setTimer(30);
      Alert.alert('Link Resent', `A new verification link has been sent to ${user?.email}`);
    } catch (err: any) {
      setError('Failed to resend verification email. Please try again in a moment.');
    } finally {
      setResending(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  return (
    <View style={[styles.safeArea, { backgroundColor: colors.bg, paddingTop: topPadding }]}>
      <LinearGradient colors={[colors.gradientStart, colors.gradientEnd]} style={styles.gradientContainer}>
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingHorizontal: spacing.lg }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Mail Icon Badge */}
          <View style={styles.topHeaderBox}>
            <View style={[styles.badgeCircle, { backgroundColor: colors.brandLight }]}>
              <Ionicons name="mail-unread-outline" size={38} color={colors.brandPrimary} />
            </View>

            <AppText variant="xl" weight="bold" align="center" style={{ marginTop: spacing.md }}>
              Check Your Email Inbox
            </AppText>

            <AppText variant="sm" color="secondary" align="center" style={{ marginTop: 8, lineHeight: 22 }}>
              We sent an official Firebase verification link to {'\n'}
              <AppText variant="sm" weight="bold" customColor={colors.brandPrimary}>
                {user?.email || 'your registered email'}
              </AppText>
            </AppText>
          </View>

          {/* Direct Page Content (No Card Wrapper) */}
          <View style={styles.directPageContainer}>
            <AppText variant="xs" color="secondary" align="center" style={{ lineHeight: 18, marginBottom: 20 }}>
              Please open your email application, click the verification link, and then return to tap the button below:
            </AppText>

            {/* Error Message */}
            {!!error && (
              <AppText variant="xs" customColor={colors.danger} align="center" style={{ marginBottom: 16 }}>
                {error}
              </AppText>
            )}

            {/* Main Action Button */}
            <AppButton
              title={loading ? 'Checking Link Verification...' : 'I Have Verified My Email'}
              variant="primary"
              size="lg"
              fullWidth
              loading={loading}
              disabled={loading}
              onPress={handleCheckStatus}
              style={{ borderRadius: radius.full, backgroundColor: colors.brandPrimary }}
            />

            {/* Resend Link Button */}
            <TouchableOpacity
              onPress={handleResendLink}
              disabled={timer > 0 || resending}
              style={[
                styles.resendBtn,
                {
                  borderColor: timer > 0 ? colors.border : colors.brandPrimary,
                  backgroundColor: colors.surfaceElevated,
                },
              ]}
            >
              <Ionicons
                name="paper-plane-outline"
                size={16}
                color={timer > 0 ? colors.textMuted : colors.brandPrimary}
              />
              <AppText
                variant="xs"
                weight="bold"
                customColor={timer > 0 ? colors.textMuted : colors.brandPrimary}
                style={{ marginLeft: 6 }}
              >
                {timer > 0 ? `Resend Verification Link in ${timer}s` : 'Resend Verification Link'}
              </AppText>
            </TouchableOpacity>

            {/* Sign Out Link */}
            <TouchableOpacity onPress={handleSignOut} style={styles.signOutBtn}>
              <Ionicons name="log-out-outline" size={16} color={colors.textMuted} />
              <AppText variant="xs" color="secondary" style={{ marginLeft: 6 }}>
                Sign out or use a different account
              </AppText>
            </TouchableOpacity>
          </View>
        </ScrollView>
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
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 32,
  },
  topHeaderBox: {
    alignItems: 'center',
    marginBottom: 24,
  },
  badgeCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  directPageContainer: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  resendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 999,
    borderWidth: 1,
    marginTop: 14,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 28,
  },
});
