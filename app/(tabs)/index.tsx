import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  Platform,
  NativeSyntheticEvent,
  NativeScrollEvent,
  LayoutAnimation,
  UIManager,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../../theme';
import { useAuth } from '../../hooks/useAuth';
import { useEvents } from '../../hooks/useEvents';
import { AppText, AppInput, AppButton, AppCard, Skeleton } from '../../components/ui';
import { FilterBar } from '../../components/features/FilterBar';
import { EventCard } from '../../components/features/EventCard';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function DiscoverScreen() {
  const { colors, spacing, radius } = useTheme();
  const { fullProfile } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top || 0, Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 47);

  const [isFilterVisible, setIsFilterVisible] = React.useState(true);
  const lastScrollY = React.useRef(0);

  const {
    events,
    loading,
    refreshing,
    refresh,
    category,
    setCategory,
    searchQuery,
    setSearchQuery,
  } = useEvents();

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const currentY = event.nativeEvent.contentOffset.y;
    const diff = currentY - lastScrollY.current;

    // Near top of list: always show filters
    if (currentY <= 20) {
      if (!isFilterVisible) {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setIsFilterVisible(true);
      }
    }
    // Scrolling down (reading content feed): hide filter bar to maximize viewing area
    else if (diff > 10 && isFilterVisible) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setIsFilterVisible(false);
    }
    // Scrolling up (returning towards top): show filter bar
    else if (diff < -10 && !isFilterVisible) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setIsFilterVisible(true);
    }

    lastScrollY.current = currentY;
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
      {/* Main Discover Event Feed List */}
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{
          paddingBottom: spacing.xl,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={colors.accent}
          />
        }
      >
        {/* Header Section */}
        <View
          style={[
            styles.header,
            {
              paddingHorizontal: spacing.md,
              paddingTop: spacing.sm,
              paddingBottom: spacing.xs,
              backgroundColor: colors.bg,
            },
          ]}
        >
          <View style={styles.headerTopRow}>
            <AppText variant="hero" weight="bold" color="primary">
              Events
            </AppText>

            {/* Header Action Buttons */}
            <View style={styles.headerActions}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.push('/search')}
                style={[
                  styles.headerActionIconBtn,
                  { backgroundColor: colors.surfaceElevated, borderRadius: radius.full },
                ]}
              >
                <Ionicons name="search-outline" size={20} color={colors.textPrimary} />
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.push('/notifications')}
                style={[
                  styles.headerActionIconBtn,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderRadius: radius.full,
                    marginLeft: spacing.sm,
                  },
                ]}
              >
                <Ionicons name="notifications-outline" size={20} color={colors.textPrimary} />
              </TouchableOpacity>

              {fullProfile?.role === 'organizer' && fullProfile?.isVerified === true && (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => router.push('/create')}
                  style={[
                    styles.headerActionIconBtn,
                    {
                      backgroundColor: colors.accent,
                      borderRadius: radius.full,
                      marginLeft: spacing.sm,
                    },
                  ]}
                >
                  <Ionicons name="add" size={22} color="#FFFFFF" />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Category Filter Bar */}
          <FilterBar
            selectedCategory={category}
            onSelectCategory={setCategory}
            style={{ marginHorizontal: -spacing.md, marginTop: spacing.xs }}
          />
        </View>

        {/* Main Content Area */}
        <View style={{ paddingHorizontal: spacing.md }}>
          {loading ? (
            <View style={{ marginTop: spacing.md }}>
              <Skeleton height={240} style={{ marginBottom: spacing.md }} />
              <Skeleton height={240} style={{ marginBottom: spacing.md }} />
            </View>
          ) : events.length === 0 ? (
            <AppCard style={styles.emptyCard}>
              <Ionicons name="calendar-outline" size={48} color={colors.textMuted} />
              <AppText variant="lg" weight="bold" style={{ marginTop: spacing.sm }}>
                No events found
              </AppText>
              <AppText variant="sm" color="secondary" align="center" style={{ marginTop: spacing.xs }}>
                Try selecting a different category filter or search query.
              </AppText>
              <AppButton
                title="Reset Filters"
                variant="outline"
                size="sm"
                onPress={() => {
                  setCategory('all');
                  setSearchQuery('');
                }}
                style={{ marginTop: spacing.md }}
              />
            </AppCard>
          ) : (
            events.map((item) => (
              <EventCard
                key={item.id}
                event={item}
                onPress={() => router.push({ pathname: '/event/[id]', params: { id: item.id } })}
              />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {},
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerActionIconBtn: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    marginTop: 24,
  },
});
