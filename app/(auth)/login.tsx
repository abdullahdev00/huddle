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

export default function LoginScreen() {
  const { colors, spacing, radius } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top || 0, Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 47);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = () => {
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    router.replace('/(tabs)');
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
        {/* Top Header Navigation for Onboarding Tour */}
        <View style={styles.topTourBar}>
          <TouchableOpacity
            onPress={() => router.push('/onboarding')}
            activeOpacity={0.8}
            style={[styles.tourPillBtn, { backgroundColor: colors.brandLight }]}
          >
            <Ionicons name="sparkles" size={14} color={colors.brandPrimary} />
            <AppText variant="xs" weight="bold" customColor={colors.brandPrimary} style={{ marginLeft: 4 }}>
              Onboarding Tour
            </AppText>
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingHorizontal: spacing.lg }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Icon Badge */}
          <View style={styles.topHeaderBox}>
            <View style={[styles.avatarBadgeCircle, { backgroundColor: colors.brandLight }]}>
              <Ionicons name="person" size={28} color={colors.brandPrimary} />
            </View>

            <AppText variant="xl" weight="bold" align="center" style={{ marginTop: spacing.md }}>
              Welcome back to Huddle
            </AppText>
            <AppText
              variant="sm"
              color="secondary"
              align="center"
              style={{ marginTop: spacing.xs, maxWidth: 300, lineHeight: 18 }}
            >
              Securely access your account and manage your tech events with ease.
            </AppText>
          </View>

          {/* Form Controls */}
          <View style={styles.formBox}>
            <AppInput
              label="Email"
              placeholder="Enter email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                setError('');
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon={<Ionicons name="mail-outline" size={18} color={colors.textMuted} />}
            />

            <AppInput
              label="Password"
              placeholder="Password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setError('');
              }}
              secureTextEntry={!showPassword}
              error={error}
              leftIcon={<Ionicons name="lock-closed-outline" size={18} color={colors.textMuted} />}
              rightIcon={
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={colors.textMuted}
                  />
                </TouchableOpacity>
              }
            />

            {/* Primary Capsule Log In Button */}
            <AppButton
              title="Log In"
              variant="primary"
              size="lg"
              fullWidth
              onPress={handleLogin}
              style={[styles.primaryLoginBtn, { backgroundColor: colors.brandPrimary, borderRadius: radius.full }]}
            />

            {/* Forgot Password Link */}
            <TouchableOpacity
              onPress={() => router.push('/(auth)/forgot-password')}
              style={styles.forgotPassBtn}
            >
              <AppText variant="xs" weight="bold" color="accent">
                Forgot Password?
              </AppText>
            </TouchableOpacity>

            {/* Divider Or */}
            <View style={styles.dividerRow}>
              <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
              <AppText variant="xs" color="secondary" style={styles.dividerText}>
                Or
              </AppText>
              <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
            </View>

            {/* Social Login Buttons Row */}
            <View style={styles.socialRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.replace('/(tabs)')}
                style={[styles.socialPill, { borderColor: colors.border, backgroundColor: colors.surfaceElevated }]}
              >
                <Ionicons name="logo-apple" size={18} color={colors.textPrimary} />
                <AppText variant="xs" weight="bold" style={{ marginLeft: 6 }}>
                  Apple
                </AppText>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.replace('/(tabs)')}
                style={[styles.socialPill, { borderColor: colors.border, backgroundColor: colors.surfaceElevated }]}
              >
                <Ionicons name="logo-google" size={18} color="#EA4335" />
                <AppText variant="xs" weight="bold" style={{ marginLeft: 6 }}>
                  Google
                </AppText>
              </TouchableOpacity>
            </View>

            {/* Toggle to Sign Up */}
            <View style={styles.toggleFooter}>
              <AppText variant="xs" color="secondary">
                Don’t have an account?{' '}
              </AppText>
              <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                <AppText variant="xs" weight="bold" color="accent">
                  Sign Up
                </AppText>
              </TouchableOpacity>
            </View>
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
  topTourBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    alignItems: 'flex-end',
  },
  tourPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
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
  primaryLoginBtn: {
    marginTop: 12,
  },
  forgotPassBtn: {
    alignSelf: 'center',
    marginTop: 14,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    marginHorizontal: 12,
  },
  socialRow: {
    flexDirection: 'row',
    gap: 12,
  },
  socialPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 999,
    borderWidth: 1,
  },
  toggleFooter: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 28,
  },
});
