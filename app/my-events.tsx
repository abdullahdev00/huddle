import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  StatusBar,
  Platform,
  TouchableOpacity,
  Alert,
  Modal,
  SafeAreaView,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { useAuth } from '../hooks/useAuth';
import { AppText, AppCard, AppButton, AppInput } from '../components/ui';
import { EventCard } from '../components/features/EventCard';
import { eventsRepository } from '../data/eventsRepository';
import { EventItem } from '../types/event';

export default function MyEventsScreen() {
  const { colors, spacing, radius } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams<{ tab?: 'attending' | 'hosted' | 'saved' }>();
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top || 0, Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 47);

  const [activeTab, setActiveTab] = useState<'all' | 'hosted' | 'attending' | 'saved'>(
    (params.tab as any) || 'all'
  );
  const [viewMode, setViewMode] = useState<'list' | 'compact'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [allEvents, setAllEvents] = useState<EventItem[]>([]);
  const [hostedEvents, setHostedEvents] = useState<EventItem[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [actionSheetVisible, setActionSheetVisible] = useState(false);

  const [attendingEvents, setAttendingEvents] = useState<EventItem[]>([]);
  const [savedEvents, setSavedEvents] = useState<EventItem[]>([]);

  useEffect(() => {
    loadEvents();
  }, [user?.uid]);

  const loadEvents = async () => {
    try {
      const data = await eventsRepository.getEvents();
      setAllEvents(data);

      if (user?.uid) {
        const userCreated = await eventsRepository.getEventsByOrganizer(user.uid);
        setHostedEvents(userCreated);

        const userAttending = await eventsRepository.getUserAttendingEvents(user.uid);
        setAttendingEvents(userAttending);

        const userSaved = await eventsRepository.getUserSavedEvents(user.uid);
        setSavedEvents(userSaved);
      }
    } catch (err) {
      console.error('Failed to load events:', err);
    }
  };

  const hostedList = hostedEvents.length > 0 ? hostedEvents : allEvents.filter((e) => e.organizerId === user?.uid);

  const currentTabRaw =
    activeTab === 'all'
      ? allEvents
      : activeTab === 'attending'
      ? attendingEvents
      : activeTab === 'hosted'
      ? hostedList
      : savedEvents;

  const filteredEvents = currentTabRaw.filter((e) =>
    e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.location?.city?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCardPress = (event: EventItem) => {
    // If user is owner/organizer of the event or in hosted tab, show Action Sheet (Edit / Delete)
    if (activeTab === 'hosted' || event.organizerId === user?.uid) {
      setSelectedEvent(event);
      setActionSheetVisible(true);
    } else {
      router.push({ pathname: '/event/[id]', params: { id: event.id } });
    }
  };

  const handleDeleteEvent = () => {
    if (!selectedEvent) return;
    Alert.alert(
      'Delete Event Post',
      `Are you sure you want to permanently delete "${selectedEvent.title}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await eventsRepository.deleteEvent(selectedEvent.id);
              setActionSheetVisible(false);
              setSelectedEvent(null);
              await loadEvents();
              Alert.alert('Event Deleted', 'The event has been permanently removed.');
            } catch (err) {
              console.error('Failed to delete event:', err);
              Alert.alert('Error', 'Could not delete event.');
            }
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.safeArea, { backgroundColor: colors.bg, paddingTop: topPadding }]}>
      {/* Header Bar */}
      <View style={[styles.headerBar, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <AppText variant="lg" weight="bold">
          All Events
        </AppText>
        <View style={styles.liquidGlassToggleContainer}>
          <TouchableOpacity
            onPress={() => setViewMode('list')}
            style={[styles.toggleBtn, { backgroundColor: viewMode === 'list' ? colors.brandPrimary : 'transparent' }]}
          >
            <Ionicons name="list-outline" size={16} color={viewMode === 'list' ? '#FFFFFF' : colors.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setViewMode('compact')}
            style={[styles.toggleBtn, { backgroundColor: viewMode === 'compact' ? colors.brandPrimary : 'transparent' }]}
          >
            <Ionicons name="grid-outline" size={16} color={viewMode === 'compact' ? '#FFFFFF' : colors.textMuted} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ paddingHorizontal: spacing.md, paddingTop: spacing.md }}>
        {/* Search Bar */}
        <AppInput
          placeholder="Search my events..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          leftIcon={<Ionicons name="search-outline" size={18} color={colors.textMuted} />}
          containerStyle={{ marginBottom: spacing.sm }}
        />

        {/* Category Filter Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['all', 'hosted', 'attending', 'saved'] as const).map((tab) => (
              <TouchableOpacity
                key={tab}
                activeOpacity={0.8}
                onPress={() => setActiveTab(tab)}
                style={[
                  styles.tabCapsule,
                  {
                    backgroundColor: activeTab === tab ? colors.brandPrimary : colors.surfaceElevated,
                    borderColor: activeTab === tab ? colors.brandPrimary : colors.border,
                  },
                ]}
              >
                <AppText
                  variant="xs"
                  weight="bold"
                  customColor={activeTab === tab ? '#FFFFFF' : colors.textPrimary}
                  style={{ textTransform: 'capitalize' }}
                >
                  {tab} ({tab === 'all' ? allEvents.length : tab === 'hosted' ? hostedList.length : tab === 'attending' ? attendingEvents.length : savedEvents.length})
                </AppText>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Events List Feed */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: spacing.md, paddingBottom: spacing.xxl }}
      >
        {filteredEvents.length === 0 ? (
          <AppCard style={{ alignItems: 'center', paddingVertical: 40 }}>
            <Ionicons name="calendar-outline" size={40} color={colors.textMuted} />
            <AppText variant="md" weight="bold" style={{ marginTop: 12 }}>
              No Events Found
            </AppText>
            <AppText variant="xs" color="secondary" align="center" style={{ marginTop: 4 }}>
              You don’t have any {activeTab} events matching your search criteria.
            </AppText>
          </AppCard>
        ) : (
          filteredEvents.map((item) => (
            <EventCard
              key={item.id}
              event={item}
              compact={viewMode === 'compact'}
              onPress={() => handleCardPress(item)}
            />
          ))
        )}
      </ScrollView>

      {/* Event Action Sheet Modal (Edit & Delete Options) */}
      <Modal
        visible={actionSheetVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setActionSheetVisible(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setActionSheetVisible(false)}
          style={styles.modalOverlay}
        >
          <TouchableOpacity activeOpacity={1} style={[styles.modalSheet, { backgroundColor: colors.surface }]}>
            <View style={[styles.sheetHeader, { borderBottomColor: colors.border }]}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <AppText variant="md" weight="bold" numberOfLines={1}>
                  {selectedEvent?.title}
                </AppText>
                <AppText variant="xs" color="secondary">
                  Event ID: {selectedEvent?.id}
                </AppText>
              </View>
              <TouchableOpacity onPress={() => setActionSheetVisible(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={22} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <View style={{ paddingVertical: 16 }}>
              {/* Option 1: View Event Page */}
              <TouchableOpacity
                style={[styles.actionOptionRow, { borderBottomColor: colors.border }]}
                onPress={() => {
                  setActionSheetVisible(false);
                  if (selectedEvent) {
                    router.push({ pathname: '/event/[id]', params: { id: selectedEvent.id } });
                  }
                }}
              >
                <Ionicons name="eye-outline" size={20} color={colors.brandPrimary} />
                <AppText variant="md" weight="medium" style={{ flex: 1, marginLeft: 12 }}>
                  View Event Page
                </AppText>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </TouchableOpacity>

              {/* Option 2: Edit Event Details */}
              <TouchableOpacity
                style={[styles.actionOptionRow, { borderBottomColor: colors.border }]}
                onPress={() => {
                  setActionSheetVisible(false);
                  if (selectedEvent) {
                    router.push({ pathname: '/create', params: { editId: selectedEvent.id } });
                  }
                }}
              >
                <Ionicons name="create-outline" size={20} color="#8B5CF6" />
                <AppText variant="md" weight="medium" style={{ flex: 1, marginLeft: 12 }}>
                  Edit Event Details
                </AppText>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </TouchableOpacity>

              {/* Option 3: Delete Event (Red Danger) */}
              <TouchableOpacity
                style={styles.actionOptionRow}
                onPress={handleDeleteEvent}
              >
                <Ionicons name="trash-outline" size={20} color={colors.danger} />
                <AppText variant="md" weight="semibold" customColor={colors.danger} style={{ flex: 1, marginLeft: 12 }}>
                  Delete Event
                </AppText>
                <Ionicons name="chevron-forward" size={18} color={colors.danger} />
              </TouchableOpacity>
            </View>

            <AppButton
              title="Cancel"
              variant="outline"
              size="lg"
              onPress={() => setActionSheetVisible(false)}
              style={{ borderRadius: radius.full }}
            />
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  liquidGlassToggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(150, 150, 150, 0.12)',
  },
  toggleBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabCapsule: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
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
  actionOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
});
