import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { type Event, type Seat, fetchAvailableSeats } from '../api';
import { MAX_SEATS, formatPrice, toggleSeat, total } from '../rules';

type Props = {
  event: Event;
  onBack: () => void;
  load?: (eventId: number) => Promise<Seat[]>;
};

export function EventScreen({ event, onBack, load = fetchAvailableSeats }: Props) {
  const [seats, setSeats] = useState<Seat[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Seat[]>([]);

  useEffect(() => {
    load(event.id)
      .then(setSeats)
      .catch((e: Error) => setError(e.message));
  }, [event.id, load]);

  return (
    <View style={styles.screen}>
      <Pressable testID="back" accessibilityRole="button" accessibilityLabel="Back to events" onPress={onBack} style={styles.back}>
        <Text>‹ Events</Text>
      </Pressable>
      <Text testID="event-name" accessibilityRole="header" style={styles.title}>
        {event.name}
      </Text>
      <Text>{event.venue}</Text>

      {error && (
        <Text testID="seats-error" accessibilityRole="alert" style={styles.error}>
          Couldn't load seats. {error}
        </Text>
      )}
      {!seats && !error && <ActivityIndicator accessibilityLabel="Loading seats" style={styles.loading} />}
      {seats && (
        <FlatList
          testID="seats-list"
          data={seats}
          keyExtractor={(seat) => String(seat.id)}
          renderItem={({ item }) => {
            const picked = selected.some((s) => s.id === item.id);
            return (
              <Pressable
                testID={`seat-${item.id}`}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: picked }}
                accessibilityLabel={`Seat ${item.label}, ${item.section}, ${formatPrice(item.price_cents)}`}
                onPress={() => setSelected((current) => toggleSeat(current, item))}
                style={[styles.seat, picked && styles.picked]}>
                <Text>
                  {item.label} · {item.section}
                </Text>
                <Text>{formatPrice(item.price_cents)}</Text>
              </Pressable>
            );
          }}
        />
      )}

      <View style={styles.summary} accessibilityLiveRegion="polite">
        <Text testID="selection-count">
          {selected.length} of {MAX_SEATS} seats
        </Text>
        <Text testID="total" accessibilityLabel={`Total ${formatPrice(total(selected))}`} style={styles.total}>
          {formatPrice(total(selected))}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  back: { paddingVertical: 8, alignSelf: 'flex-start' },
  title: { fontSize: 22, fontWeight: '700', marginTop: 4 },
  loading: { marginTop: 32 },
  error: { marginTop: 16, color: '#a40e26' },
  seat: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#d0d7de' },
  picked: { backgroundColor: '#ddf4ff' },
  summary: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 12, borderTopWidth: 1, borderTopColor: '#8c959f' },
  total: { fontSize: 18, fontWeight: '700' },
});
