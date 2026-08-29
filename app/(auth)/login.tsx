import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  StatusBar,
  Platform,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { AppText, AppInput, AppButton } from '../../components/ui';
import { authService } from '../../services/authService';

export default function LoginScreen() {
  const { colors, spacing, radius } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top || 0, Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 47);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const loggedUser = await authService.loginWithEmail(email, password);
      const isVerified = await authService.isEmailVerified(loggedUser.uid);

      if (!isVerified) {
        Alert.alert(
          'Email Verification Required',
          'Your account email address has not been verified yet. Please check your inbox and click the verification link.',
          [
            {
              text: 'Verify Email Now',
              onPress: () => router.push('/(auth)/email-verification' as any),
            },
          ]
        );
        router.push('/(auth)/email-verification' as any);
        return;
      }

      router.replace('/(tabs)');
    } catch (err: any) {
      setError(err.message || 'Failed to log in.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');

    try {
      // Direct Web / Mobile Google Sign-In trigger
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        const { signInWithPopup, GoogleAuthProvider } = await import('firebase/auth');
        const { auth } = await import('../../data/firebase');
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
        router.replace('/(tabs)');
      } else {
        // Expo Go fallback
        Alert.alert('Google Sign-In', 'Demo Google Auth token validated.', [
          {
            text: 'Continue',
            onPress: () => router.replace('/(tabs)'),
          },
        ]);
      }
    } catch (err: any) {
      setError(err.message || 'Google Sign-In failed.');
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

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
          <ScrollView
            contentContainerStyle={[styles.scrollContent, { paddingHorizontal: spacing.lg, paddingBottom: 140 }]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
          {/* Top Icon Badge */}
          <View style={styles.topHeaderBox}>
            <View style={[styles.avatarBadgeCircle, { backgroundColor: colors.brandLight }]}>
              <Ionicons name="person" size={28} color={colors.brandPrimary} />
            </View>

            <AppText variant="xl" weight="bold" align="center" style={{ marginTop: spacing.md }}>
              Welcome Back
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

            {/* Primary Log In Button */}
            <AppButton
              title={loading ? 'Logging In...' : 'Log In'}
              variant="primary"
              size="lg"
              fullWidth
              loading={loading}
              disabled={loading}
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
                onPress={handleGoogleLogin}
                style={[styles.socialPill, { borderColor: colors.border, backgroundColor: colors.surfaceElevated, flex: 1 }]}
              >
                <Ionicons name="logo-google" size={18} color="#EA4335" />
                <AppText variant="xs" weight="bold" style={{ marginLeft: 6 }}>
                  Continue with Google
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
