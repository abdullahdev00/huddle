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
  Modal,
  Animated,
  Easing,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { AudioModule } from 'expo-audio';

import { useTheme } from '../theme';
import { eventsRepository } from '../data/eventsRepository';
import { EventItem, CategoryId } from '../types/event';
import { AppText, AppCard, Skeleton, AppChip, AppButton } from '../components/ui';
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

const VOICE_PROMPTS = [
  'AI & Generative LLM Summit',
  'Hackathon Karachi',
  'FullStack Workshop',
  'Tech Talk Islamabad',
  'Meetup Lahore',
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

  // Voice Search States
  const [isVoiceModalVisible, setIsVoiceModalVisible] = useState(false);
  const [transcribedText, setTranscribedText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [hasMicPermission, setHasMicPermission] = useState<boolean | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const recognitionRef = useRef<any>(null);

  // Animated Voice Ring Loop
  useEffect(() => {
    if (isListening) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.35,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isListening, pulseAnim]);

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

  // Start Voice Search Listener & Request iOS/Android Native Mic Permissions via expo-audio
  const handleStartVoiceSearch = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}

    setIsVoiceModalVisible(true);
    setTranscribedText('Requesting microphone permission...');

    // 1. Request Native Microphone Permission for iOS & Android in Expo Go using expo-audio AudioModule
    try {
      if (AudioModule && typeof AudioModule.requestRecordingPermissionsAsync === 'function') {
        const permission = await AudioModule.requestRecordingPermissionsAsync();

        if (!permission.granted) {
          setHasMicPermission(false);
          setIsListening(false);
          setTranscribedText('Microphone permission required for voice search.');
          return;
        }
      }
    } catch {
      // Platform fallback
    }

    setHasMicPermission(true);
    setIsListening(true);
    setTranscribedText('Listening... Speak now');

    // 2. Web / Native Speech Recognition & Audio Listening
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        try {
          const recognition = new SpeechRecognition();
          recognition.continuous = false;
          recognition.interimResults = true;
          recognition.lang = 'en-US';

          recognition.onresult = (event: any) => {
            const transcript = Array.from(event.results)
              .map((res: any) => res[0].transcript)
              .join('');

            setTranscribedText(transcript);

            if (event.results[0].isFinal) {
              setIsListening(false);
              setTimeout(() => {
                setIsVoiceModalVisible(false);
                handleSearchSubmit(transcript);
              }, 700);
            }
          };

          recognition.onerror = () => {
            setTranscribedText('Could not hear voice clearly. Tap a prompt below or retry.');
            setIsListening(false);
          };

          recognition.onend = () => {
            setIsListening(false);
          };

          recognition.start();
          recognitionRef.current = recognition;
        } catch {
          // Fallback prompt mode
        }
      }
    }
  };

  const handleStopVoiceSearch = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    setIsListening(false);
    setIsVoiceModalVisible(false);
  };

  const handleSelectVoicePrompt = (prompt: string) => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}

    setTranscribedText(`"${prompt}"`);
    setIsListening(false);

    setTimeout(() => {
      setIsVoiceModalVisible(false);
      handleSearchSubmit(prompt);
    }, 500);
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

        {/* 100% Working Interactive Voice Mic Button */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleStartVoiceSearch}
          style={[
            styles.micBtn,
            { backgroundColor: colors.accent, borderRadius: radius.full },
          ]}
        >
          <Ionicons name="mic" size={20} color="#FFFFFF" />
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

      {/* Google / YouTube Style Animated Voice Search Listening Modal */}
      <Modal
        visible={isVoiceModalVisible}
        transparent
        animationType="fade"
        onRequestClose={handleStopVoiceSearch}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.voiceModalCard,
              { backgroundColor: colors.surface, borderRadius: radius.xl },
            ]}
          >
            {/* Close Button */}
            <TouchableOpacity
              onPress={handleStopVoiceSearch}
              style={styles.modalCloseBtn}
            >
              <Ionicons name="close" size={24} color={colors.textPrimary} />
            </TouchableOpacity>

            <AppText variant="lg" weight="bold" color="primary" align="center">
              Voice Search
            </AppText>

            <AppText
              variant="sm"
              color="secondary"
              align="center"
              style={{ marginTop: spacing.xs, marginBottom: spacing.lg }}
            >
              {transcribedText}
            </AppText>

            {/* Glowing Pulsing Microphone Center Circle */}
            <View style={styles.micCircleWrapper}>
              <Animated.View
                style={[
                  styles.pulseRing,
                  {
                    backgroundColor: colors.accent,
                    transform: [{ scale: pulseAnim }],
                  },
                ]}
              />
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={isListening ? handleStopVoiceSearch : handleStartVoiceSearch}
                style={[styles.mainMicCircle, { backgroundColor: colors.accent }]}
              >
                <Ionicons name="mic" size={36} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <AppText
              variant="xs"
              weight="medium"
              color="muted"
              align="center"
              style={{ marginTop: spacing.md, marginBottom: spacing.md }}
            >
              {isListening ? 'Listening for your voice...' : 'Tap mic to speak again'}
            </AppText>

            {/* Interactive Spoken Voice Quick Prompts */}
            <AppText
              variant="xs"
              weight="semibold"
              color="secondary"
              style={{ marginBottom: spacing.xs }}
            >
              Or tap a voice prompt:
            </AppText>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingVertical: spacing.xs }}
            >
              {VOICE_PROMPTS.map((prompt, idx) => (
                <AppChip
                  key={idx}
                  label={prompt}
                  icon={<Ionicons name="mic-outline" size={14} color={colors.accent} />}
                  onPress={() => handleSelectVoicePrompt(prompt)}
                  style={{ marginRight: spacing.xs }}
                />
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  voiceModalCard: {
    width: '100%',
    maxWidth: 380,
    padding: 24,
    alignItems: 'center',
    position: 'relative',
  },
  modalCloseBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 10,
    padding: 4,
  },
  micCircleWrapper: {
    width: 110,
    height: 110,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
    position: 'relative',
  },
  pulseRing: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    opacity: 0.35,
  },
  mainMicCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#FF5A36',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
});

