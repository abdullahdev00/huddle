import { useState, useEffect, useCallback } from 'react';
import { EventItem, EventFilter, CategoryId } from '../types/event';
import { eventsRepository } from '../data/eventsRepository';

export const useEvents = (initialFilter?: EventFilter) => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [category, setCategory] = useState<CategoryId>(initialFilter?.category || 'all');
  const [city, setCity] = useState<string>(initialFilter?.city || 'All Cities');
  const [searchQuery, setSearchQuery] = useState<string>(initialFilter?.searchQuery || '');

  const fetchEvents = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const data = await eventsRepository.getEvents({
        category,
        city,
        searchQuery,
      });
      setEvents(data);
    } catch (err) {
      console.error('Failed to load events repository:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [category, city, searchQuery]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const refresh = () => fetchEvents(true);

  return {
    events,
    loading,
    refreshing,
    refresh,
    category,
    setCategory,
    city,
    setCity,
    searchQuery,
    setSearchQuery,
  };
};
