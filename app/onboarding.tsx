import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { AppText, AppCard } from '../components/ui';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    title: 'Your Events,\nPerfectly Planned',
    subtitle: 'Effortlessly create and organize your tech meetups, hackathons, and workshops. Start exploring now!',
    type: 'itinerary',
  },
  {
    id: '2',
    title: 'Discover\nCommunities Nearby',
    subtitle: 'See where developers and tech leaders are gathering across Karachi, Lahore, and Islamabad.',
    type: 'map',
  },
  {
    id: '3',
    title: 'Stay Updated\nwith Top Places',
    subtitle: 'Find trending developer conferences and must-attend hackathons tailored to your tech stack.',
    type: 'trending',
  },
];

export default function OnboardingScreen() {
  const { colors, spacing, radius } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top || 0, Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 47);
  const scrollViewRef = useRef<ScrollView>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = (event: any) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffsetX / SCREEN_WIDTH);
    if (index !== activeIndex && index >= 0 && index < SLIDES.length) {
      setActiveIndex(index);
    }
  };

  const handleNext = () => {
    if (activeIndex < SLIDES.length - 1) {
      const nextIndex = activeIndex + 1;
      scrollViewRef.current?.scrollTo({ x: nextIndex * SCREEN_WIDTH, animated: true });
      setActiveIndex(nextIndex);
    } else {
      router.replace('/(auth)/login');
    }
  };

  const renderSlideIllustration = (type: string) => {
    if (type === 'itinerary') {
      return (
        <View style={styles.illustrationWrapper}>
          <AppCard style={[styles.mainCard, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.avatarRow}>
                <View style={[styles.miniAvatar, { backgroundColor: colors.accent }]}>
                  <Ionicons name="person" size={14} color="#FFF" />
                </View>
                <View style={[styles.dateBadge, { backgroundColor: colors.accent }]}>
                  <AppText variant="xs" weight="bold" customColor="#FFF">
                    15 Sep
                  </AppText>
                  <AppText variant="xs" customColor="#FFF" style={{ fontSize: 9 }}>
                    3 Days
                  </AppText>
                </View>
              </View>
            </View>

            <View style={{ marginTop: spacing.sm }}>
              <AppText variant="md" weight="bold">
                HackGovt 2026
              </AppText>
              <AppText variant="xs" color="secondary">
                Karachi, Pakistan
              </AppText>

              <View style={[styles.budgetChip, { backgroundColor: colors.surface, marginTop: spacing.xs }]}>
                <AppText variant="xs" weight="bold" color="accent">
                  Prize Pool: PKR 1M
                </AppText>
              </View>
            </View>

            {/* Sub Floating Card */}
            <View style={[styles.subFloatingCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="location" size={14} color={colors.accent} />
                <AppText variant="xs" weight="bold" style={{ marginLeft: 4 }}>
                  NIC Karachi Hall
                </AppText>
              </View>
              <AppText variant="xs" color="secondary" style={{ marginTop: 2, fontSize: 10 }}>
                48-Hour Open Civic Hackathon
              </AppText>
            </View>
          </AppCard>
        </View>
      );
    }

    if (type === 'map') {
      return (
        <View style={styles.illustrationWrapper}>
          <View style={[styles.mapGraphicBox, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
            <View style={styles.mapGridPattern}>
              <Ionicons name="map" size={72} color={colors.textMuted} />
            </View>

            {/* Floating Avatars */}
            <View style={[styles.pinBadge, { top: '25%', left: '20%', backgroundColor: colors.surfaceElevated }]}>
              <Ionicons name="location" size={14} color={colors.accent} />
              <AppText variant="xs" weight="bold" style={{ marginLeft: 4 }}>
                Karachi Tech Hub
              </AppText>
            </View>

            <View style={[styles.pinBadge, { top: '55%', right: '15%', backgroundColor: colors.surfaceElevated }]}>
              <Ionicons name="people" size={14} color={colors.brandPrimary} />
              <AppText variant="xs" weight="bold" style={{ marginLeft: 4 }}>
                Lahore Devs
              </AppText>
            </View>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.illustrationWrapper}>
        <View style={styles.trendingListStack}>
          {[
            { title: 'AI & LLM Summit', city: 'Islamabad', rating: '4.9 (120)' },
            { title: 'Expo 54 Flutter Lab', city: 'Lahore', rating: '4.8 (85)' },
            { title: 'CyberSec Workshop', city: 'Karachi', rating: '4.7 (95)' },
          ].map((item, idx) => (
            <AppCard
              key={idx}
              style={[
                styles.trendingCard,
                {
                  backgroundColor: colors.surfaceElevated,
                  borderColor: colors.border,
                  marginTop: idx > 0 ? -12 : 0,
                  transform: [{ scale: 1 - idx * 0.05 }],
                  zIndex: 3 - idx,
                },
              ]}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View>
                  <AppText variant="sm" weight="bold">
                    {item.title}
                  </AppText>
                  <AppText variant="xs" color="secondary">
                    📍 {item.city}
                  </AppText>
                </View>
                <View style={[styles.starPill, { backgroundColor: colors.surface }]}>
                  <Ionicons name="star" size={12} color={colors.warning} />
                  <AppText variant="xs" weight="bold" style={{ marginLeft: 3, fontSize: 10 }}>
                    {item.rating}
                  </AppText>
                </View>
              </View>
            </AppCard>
          ))}
        </View>
      </View>
    );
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
        style={styles.backgroundGradient}
      >
        {/* Top Header Row */}
        <View style={styles.topHeader}>
          <View style={styles.brandRow}>
            <View style={[styles.brandLogoCircle, { backgroundColor: colors.accent }]}>
              <Ionicons name="flash" size={16} color="#FFFFFF" />
            </View>
            <AppText variant="md" weight="bold" color="primary" style={{ marginLeft: 8 }}>
              Huddle
            </AppText>
          </View>

          <TouchableOpacity onPress={() => router.replace('/(auth)/login')} activeOpacity={0.7}>
            <AppText variant="xs" weight="bold" color="secondary">
              Skip
            </AppText>
          </TouchableOpacity>
        </View>

        {/* Scrollable Slide Carousel */}
        <ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          style={styles.scrollView}
        >
          {SLIDES.map((slide) => (
            <View key={slide.id} style={styles.slideContainer}>
              {/* Illustration Top Box */}
              {renderSlideIllustration(slide.type)}

              {/* Title & Subtitle */}
              <View style={styles.textContainer}>
                <AppText variant="hero" weight="bold" align="center" style={styles.slideTitle}>
                  {slide.title}
                </AppText>
                <AppText
                  variant="sm"
                  color="secondary"
                  align="center"
                  style={{ marginTop: spacing.sm, paddingHorizontal: spacing.md, lineHeight: 20 }}
                >
                  {slide.subtitle}
                </AppText>
              </View>
            </View>
          ))}
        </ScrollView>

        {/* Bottom Pagination & Action Button */}
        <View style={styles.bottomFooter}>
          {/* 3 Pagination Dots */}
          <View style={styles.paginationRow}>
            {SLIDES.map((_, idx) => (
              <View
                key={idx}
                style={[
                  styles.dot,
                  {
                    backgroundColor: activeIndex === idx ? colors.accent : colors.border,
                    width: activeIndex === idx ? 24 : 8,
                  },
                ]}
              />
            ))}
          </View>

          {/* Primary Capsule Get Started Button */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleNext}
            style={[
              styles.capsuleBtn,
              {
                backgroundColor: colors.accent,
                borderRadius: radius.full,
                shadowColor: colors.accent,
              },
            ]}
          >
            <AppText variant="md" weight="bold" customColor="#FFFFFF" align="center">
              Get Started
            </AppText>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  backgroundGradient: {
    flex: 1,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandLogoCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  slideContainer: {
    width: SCREEN_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  illustrationWrapper: {
    height: 280,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainCard: {
    width: '90%',
    padding: 16,
    borderRadius: 20,
    position: 'relative',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginLeft: 8,
    alignItems: 'center',
  },
  budgetChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  subFloatingCard: {
    marginTop: 14,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  mapGraphicBox: {
    width: '90%',
    height: 220,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  mapGridPattern: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinBadge: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  trendingListStack: {
    width: '90%',
    alignItems: 'center',
  },
  trendingCard: {
    width: '100%',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
  },
  starPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  textContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  slideTitle: {
    fontSize: 26,
    lineHeight: 34,
  },
  bottomFooter: {
    paddingHorizontal: 32,
    paddingBottom: 28,
    alignItems: 'center',
  },
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  capsuleBtn: {
    width: '100%',
    paddingVertical: 16,
    elevation: 6,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
});
