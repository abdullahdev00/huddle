import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  StatusBar,
  Platform,
  TouchableOpacity,
  KeyboardAvoidingView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { AppText, AppInput, AppButton } from '../../components/ui';
import { authService } from '../../services/authService';

export default function RegisterScreen() {
  const { colors, spacing, radius } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top || 0, Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 47);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      await authService.registerWithEmail(name, email, password);
      router.replace('/(auth)/email-verification' as any);
    } catch (err: any) {
      setError(err.message || 'Failed to create account.');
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
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
          <ScrollView
            contentContainerStyle={[styles.scrollContent, { paddingHorizontal: spacing.lg, paddingBottom: 150 }]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
          {/* Top Icon Badge */}
          <View style={styles.topHeaderBox}>
            <View style={[styles.avatarBadgeCircle, { backgroundColor: colors.brandLight }]}>
              <Ionicons name="lock-closed" size={28} color={colors.brandPrimary} />
            </View>

            <AppText variant="xl" weight="bold" align="center" style={{ marginTop: spacing.md }}>
              Create Account
            </AppText>
          </View>

          {/* Form Fields */}
          <View style={styles.formBox}>
            <AppInput
              label="Full Name"
              placeholder="Enter full name"
              value={name}
              onChangeText={(text) => {
                setName(text);
                setError('');
              }}
              leftIcon={<Ionicons name="person-outline" size={18} color={colors.textMuted} />}
            />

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

            {/* Primary Sign Up Button */}
            <AppButton
              title={loading ? 'Creating Account...' : 'Sign Up'}
              variant="primary"
              size="lg"
              fullWidth
              loading={loading}
              disabled={loading}
              onPress={handleRegister}
              style={[styles.primarySignupBtn, { backgroundColor: colors.brandPrimary, borderRadius: radius.full }]}
            />

            {/* Toggle to Log In */}
            <View style={styles.toggleRow}>
              <AppText variant="xs" color="secondary">
                Already have an account?{' '}
              </AppText>
              <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
                <AppText variant="xs" weight="bold" color="accent">
                  Log In
                </AppText>
              </TouchableOpacity>
            </View>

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

            {/* Terms Footer */}
            <AppText variant="xs" color="secondary" align="center" style={{ marginTop: 24, fontSize: 11, lineHeight: 16 }}>
              By creating an account, you agree to our Terms & Conditions and Privacy Policy.
            </AppText>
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
  primarySignupBtn: {
    marginTop: 12,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 14,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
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
});
