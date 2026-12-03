import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { type Event, fetchEvents } from '../api';
import { bookable, search } from '../rules';

type Props = { onOpen: (event: Event) => void; load?: () => Promise<Event[]> };

export function EventList({ onOpen, load = fetchEvents }: Props) {
  const [events, setEvents] = useState<Event[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    load()
      .then(setEvents)
      .catch((e: Error) => setError(e.message));
  }, [load]);

  if (error) {
    return (
      <Text testID="events-error" accessibilityRole="alert" style={styles.error}>
        Couldn't load events. {error}
      </Text>
    );
  }
  if (!events) {
    return <ActivityIndicator testID="events-loading" accessibilityLabel="Loading events" style={styles.loading} />;
  }

  const shown = search(events, query);
  return (
    <View style={styles.screen}>
      <TextInput
        testID="search"
        accessibilityLabel="Search events"
        placeholder="Search events or venues"
        value={query}
        onChangeText={setQuery}
        style={styles.search}
        autoCorrect={false}
      />
      <FlatList
        testID="events-list"
        // With the search keyboard open, the first tap on an event would only close the
        // keyboard. "handled" lets that tap open the event (found by the Detox suite).
        keyboardShouldPersistTaps="handled"
        data={shown}
        keyExtractor={(event) => String(event.id)}
        ListEmptyComponent={<Text testID="no-matches">No events match "{query.trim()}".</Text>}
        renderItem={({ item }) => {
          const open = bookable(item);
          return (
            <Pressable
              testID={`event-${item.id}`}
              accessibilityRole="button"
              accessibilityLabel={`${item.name} at ${item.venue}, ${open ? `${item.available_seats} seats left` : 'sold out'}`}
              accessibilityState={{ disabled: !open }}
              disabled={!open}
              onPress={() => onOpen(item)}
              style={[styles.row, !open && styles.soldOut]}>
              <Text style={styles.name}>{item.name}</Text>
              <Text>{item.venue}</Text>
              <Text>{open ? `${item.available_seats} seats left` : 'Sold out'}</Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  loading: { marginTop: 48 },
  error: { margin: 16, color: '#a40e26' },
  search: { margin: 12, padding: 10, borderWidth: 1, borderColor: '#8c959f', borderRadius: 6 },
  row: { paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#d0d7de' },
  soldOut: { opacity: 0.55 },
  name: { fontSize: 17, fontWeight: '600' },
});
