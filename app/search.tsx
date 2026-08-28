import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Image,
  StatusBar,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../theme';
import { eventsRepository } from '../data/eventsRepository';
import { EventItem, CategoryId } from '../types/event';
import { AppText, AppCard, Skeleton } from '../components/ui';
import { EventCard } from '../components/features/EventCard';
import { FilterBar } from '../components/features/FilterBar';

// Seeded initial recent searches for YouTube/TikTok style history
const INITIAL_RECENT_SEARCHES = [
  'AI & Generative Summit',
  'FullStack React Native',
  'Hackathon Karachi',
  'Islamabad Tech Talk',
  'Code for Pakistan',
];

export default function SearchScreen() {
  const { colors, spacing, radius } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(
    insets.top || 0,
    Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 47
  );

  const inputRef = useRef<TextInput>(null);

  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [recentSearches, setRecentSearches] = useState<string[]>(INITIAL_RECENT_SEARCHES);
  const [allEvents, setAllEvents] = useState<EventItem[]>([]);
  const [searchResults, setSearchResults] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Load sample events for suggestion matching
  useEffect(() => {
    eventsRepository.getEvents().then((data) => {
      setAllEvents(data);
    });
  }, []);

  // Auto-focus input on open
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Filter events when submitted query or category changes
  useEffect(() => {
    if (!submittedQuery.trim() && selectedCategory === 'all') {
      setSearchResults([]);
      return;
    }

    setLoading(true);
    eventsRepository
      .getEvents({
        searchQuery: submittedQuery,
        category: selectedCategory,
      })
      .then((res) => {
        setSearchResults(res);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [submittedQuery, selectedCategory]);

  const handleSearchSubmit = (searchTerm: string) => {
    const trimmed = searchTerm.trim();
    if (!trimmed) return;

    setSubmittedQuery(trimmed);
    setQuery(trimmed);

    // Save to recent searches (keep unique, max 8)
    setRecentSearches((prev) => {
      const filtered = prev.filter((s) => s.toLowerCase() !== trimmed.toLowerCase());
      return [trimmed, ...filtered].slice(0, 8);
    });
  };

  const handleClear = () => {
    setQuery('');
    setSubmittedQuery('');
    inputRef.current?.focus();
  };

  const handleRemoveRecentItem = (term: string) => {
    setRecentSearches((prev) => prev.filter((s) => s !== term));
  };

  // Compute live auto-word detection suggestions as user types
  const liveSuggestions = query.trim()
    ? allEvents
        .filter(
          (evt) =>
            evt.title.toLowerCase().includes(query.toLowerCase()) ||
            evt.category.toLowerCase().includes(query.toLowerCase()) ||
            evt.location.city.toLowerCase().includes(query.toLowerCase())
        )
        .slice(0, 6)
    : [];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.bg,
          paddingTop: topPadding,
        },
      ]}
    >
      {/* YouTube / TikTok Style Search Top Header */}
      <View
        style={[
          styles.topHeader,
          {
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.back()}
          style={styles.backBtn}
        >
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>

        <View
          style={[
            styles.inputContainer,
            {
              backgroundColor: colors.surfaceElevated,
              borderRadius: radius.full,
            },
          ]}
        >
          <TextInput
            ref={inputRef}
            value={query}
            onChangeText={(text) => {
              setQuery(text);
              if (!text) setSubmittedQuery('');
            }}
            onSubmitEditing={() => handleSearchSubmit(query)}
            placeholder="Search events, hackathons, meetups..."
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { color: colors.textPrimary }]}
            returnKeyType="search"
          />

          {query.length > 0 && (
            <TouchableOpacity onPress={handleClear} style={styles.iconInside}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => handleSearchSubmit(query || 'Hackathon')}
          style={[
            styles.micBtn,
            { backgroundColor: colors.surfaceElevated, borderRadius: radius.full },
          ]}
        >
          <Ionicons name="mic" size={20} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
      >
        {/* VIEW MODE 1: Search History & Live Auto-Word Detection (When not viewing submitted results) */}
        {!submittedQuery ? (
          <View style={{ paddingTop: spacing.sm }}>
            {/* Live Auto Suggestions while typing */}
            {query.trim().length > 0 && (
              <View style={{ marginBottom: spacing.md }}>
                <AppText
                  variant="xs"
                  weight="semibold"
                  color="secondary"
                  style={{
                    paddingHorizontal: spacing.md,
                    marginBottom: spacing.xs,
                    textTransform: 'uppercase',
                    letterSpacing: 0.8,
                  }}
                >
                  Matching Suggestions
                </AppText>
                {liveSuggestions.length === 0 ? (
                  <View style={{ paddingHorizontal: spacing.md, paddingVertical: spacing.sm }}>
                    <AppText variant="sm" color="muted">
                      No matching titles found. Press search on keyboard.
                    </AppText>
                  </View>
                ) : (
                  liveSuggestions.map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      activeOpacity={0.7}
                      onPress={() => handleSearchSubmit(item.title)}
                      style={[
                        styles.historyRow,
                        {
                          paddingHorizontal: spacing.md,
                          paddingVertical: spacing.sm,
                        },
                      ]}
                    >
                      <Ionicons
                        name="search-outline"
                        size={18}
                        color={colors.accent}
                        style={{ marginRight: spacing.md }}
                      />
                      <View style={{ flex: 1, marginRight: spacing.sm }}>
                        <AppText variant="sm" weight="semibold" numberOfLines={1}>
                          {item.title}
                        </AppText>
                        <AppText variant="xs" color="secondary">
                          {item.location.city} • {item.category.toUpperCase()}
                        </AppText>
                      </View>
                      {item.imageUrl && (
                        <Image
                          source={{ uri: item.imageUrl }}
                          style={styles.suggestionThumb}
                        />
                      )}
                      <Ionicons
                        name="call-outline"
                        size={16}
                        color={colors.textMuted}
                        style={{ marginLeft: spacing.xs, transform: [{ rotate: '-45deg' }] }}
                      />
                    </TouchableOpacity>
                  ))
                )}
              </View>
            )}

            {/* YouTube Style Recent Search History List */}
            {recentSearches.length > 0 && (
              <View>
                <View style={styles.recentHeaderRow}>
                  <AppText variant="sm" weight="bold" color="primary">
                    Recent Searches
                  </AppText>
                  <TouchableOpacity onPress={() => setRecentSearches([])}>
                    <AppText variant="xs" weight="medium" customColor={colors.accent}>
                      Clear All
                    </AppText>
                  </TouchableOpacity>
                </View>

                {recentSearches.map((term, index) => {
                  const matchedEvent = allEvents[index % Math.max(allEvents.length, 1)];

                  return (
                    <TouchableOpacity
                      key={`${term}-${index}`}
                      activeOpacity={0.7}
                      onPress={() => handleSearchSubmit(term)}
                      style={[
                        styles.historyRow,
                        {
                          paddingHorizontal: spacing.md,
                          paddingVertical: spacing.md - 2,
                        },
                      ]}
                    >
                      <Ionicons
                        name="time-outline"
                        size={20}
                        color={colors.textMuted}
                        style={{ marginRight: spacing.md }}
                      />
                      <AppText
                        variant="sm"
                        weight="medium"
                        style={{ flex: 1, marginRight: spacing.sm }}
                        numberOfLines={1}
                      >
                        {term}
                      </AppText>

                      {/* YouTube Style Item Thumbnail Preview */}
                      {matchedEvent && matchedEvent.imageUrl && (
                        <Image
                          source={{ uri: matchedEvent.imageUrl }}
                          style={styles.historyThumb}
                        />
                      )}

                      <TouchableOpacity
                        onPress={() => handleRemoveRecentItem(term)}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        style={{ marginLeft: spacing.xs }}
                      >
                        <Ionicons
                          name="call-outline"
                          size={18}
                          color={colors.textMuted}
                          style={{ transform: [{ rotate: '-45deg' }] }}
                        />
                      </TouchableOpacity>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
        ) : (
          /* VIEW MODE 2: Search Results Feed */
          <View>
            {/* Category Filter Chips Bar */}
            <FilterBar
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              style={{ paddingVertical: spacing.xs }}
            />

            <View style={{ paddingHorizontal: spacing.md, marginTop: spacing.xs }}>
              <View style={styles.resultsSummaryRow}>
                <AppText variant="sm" weight="semibold" color="secondary">
                  {loading
                    ? 'Searching events...'
                    : `${searchResults.length} events found for "${submittedQuery}"`}
                </AppText>
              </View>

              {loading ? (
                <View style={{ marginTop: spacing.md }}>
                  <Skeleton height={220} style={{ marginBottom: spacing.md }} />
                  <Skeleton height={220} style={{ marginBottom: spacing.md }} />
                </View>
              ) : searchResults.length === 0 ? (
                <AppCard style={styles.emptyCard}>
                  <Ionicons name="search-outline" size={48} color={colors.textMuted} />
                  <AppText variant="lg" weight="bold" style={{ marginTop: spacing.sm }}>
                    No results found
                  </AppText>
                  <AppText
                    variant="sm"
                    color="secondary"
                    align="center"
                    style={{ marginTop: spacing.xs }}
                  >
                    We couldn't find any events matching "{submittedQuery}". Try different keywords.
                  </AppText>
                </AppCard>
              ) : (
                searchResults.map((item) => (
                  <EventCard
                    key={item.id}
                    event={item}
                    onPress={() =>
                      router.push({ pathname: '/event/[id]', params: { id: item.id } })
                    }
                  />
                ))
              )}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  backBtn: {
    paddingRight: 10,
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 42,
    paddingHorizontal: 14,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 0,
  },
  iconInside: {
    paddingLeft: 6,
  },
  micBtn: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  recentHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyThumb: {
    width: 44,
    height: 28,
    borderRadius: 4,
    marginRight: 10,
    backgroundColor: '#2A2A2A',
  },
  suggestionThumb: {
    width: 36,
    height: 36,
    borderRadius: 6,
    marginRight: 8,
    backgroundColor: '#2A2A2A',
  },
  resultsSummaryRow: {
    paddingVertical: 8,
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    marginTop: 24,
  },
});
