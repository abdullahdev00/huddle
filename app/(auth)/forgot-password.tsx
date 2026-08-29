import React, { useState } from 'react';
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
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { AppText, AppInput, AppButton } from '../../components/ui';
import { authService } from '../../services/authService';

export default function ForgotPasswordScreen() {
  const { colors, spacing, radius } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top || 0, Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 47);

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleReset = async () => {
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      await authService.sendPasswordReset(email);
      setSent(true);
    } catch (err: any) {
      setError(err.message || 'Failed to send reset email.');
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
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientEnd]}
        style={styles.gradientContainer}
      >
        <View style={styles.topBackHeader}>
          <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingHorizontal: spacing.lg }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Icon Badge */}
          <View style={styles.topHeaderBox}>
            <View style={[styles.avatarBadgeCircle, { backgroundColor: colors.brandLight }]}>
              <Ionicons name="key" size={28} color={colors.brandPrimary} />
            </View>

            <AppText variant="xl" weight="bold" align="center" style={{ marginTop: spacing.md }}>
              Reset Password
            </AppText>
          </View>

          {/* Form */}
          <View style={styles.formBox}>
            {sent ? (
              <View style={[styles.successBox, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
                <Ionicons name="checkmark-circle" size={42} color={colors.success} />
                <AppText variant="md" weight="bold" style={{ marginTop: spacing.xs }}>
                  Reset Link Sent!
                </AppText>
                <AppText variant="xs" color="secondary" align="center" style={{ marginTop: 4 }}>
                  Check your inbox ({email}) for instructions to create a new password.
                </AppText>
                <AppButton
                  title="Back to Log In"
                  variant="primary"
                  size="md"
                  fullWidth
                  onPress={() => router.replace('/(auth)/login')}
                  style={{ marginTop: spacing.md, backgroundColor: colors.brandPrimary, borderRadius: radius.full }}
                />
              </View>
            ) : (
              <>
                <AppInput
                  label="Email Address"
                  placeholder="Enter your email"
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    setError('');
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  error={error}
                  leftIcon={<Ionicons name="mail-outline" size={18} color={colors.textMuted} />}
                />

                <AppButton
                  title="Send Reset Link"
                  variant="primary"
                  size="lg"
                  fullWidth
                  onPress={handleReset}
                  style={[styles.primaryResetBtn, { backgroundColor: colors.brandPrimary, borderRadius: radius.full }]}
                />

                <View style={styles.toggleFooter}>
                  <AppText variant="xs" color="secondary">
                    Remember password?{' '}
                  </AppText>
                  <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
                    <AppText variant="xs" weight="bold" color="accent">
                      Log In
                    </AppText>
                  </TouchableOpacity>
                </View>
              </>
            )}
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
  topBackHeader: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 20,
  },
  topHeaderBox: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarBadgeCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  formBox: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  primaryResetBtn: {
    marginTop: 12,
  },
  successBox: {
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
  },
  toggleFooter: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
});
