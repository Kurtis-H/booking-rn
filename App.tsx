import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import type { Event } from './src/api';
import { EventList } from './src/screens/EventList';
import { EventScreen } from './src/screens/EventScreen';
import { FilmRoom } from './src/screens/FilmRoom';

type Tab = 'events' | 'film';

/** Two areas, events and film, so a pair of tabs rather than a navigation library. */
export default function App() {
  const [tab, setTab] = useState<Tab>('events');
  const [open, setOpen] = useState<Event | null>(null);
  return (
    <SafeAreaView style={styles.app}>
      <View style={styles.tabs} accessibilityRole="tablist">
        {(['events', 'film'] as const).map((t) => (
          <Pressable
            key={t}
            testID={`tab-${t}`}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === t }}
            onPress={() => setTab(t)}
            style={[styles.tab, tab === t && styles.selected]}
          >
            <Text style={styles.tabText}>{t === 'events' ? 'Events' : 'Film room'}</Text>
          </Pressable>
        ))}
      </View>
      {tab === 'film' ? (
        <FilmRoom />
      ) : open ? (
        <EventScreen event={open} onBack={() => setOpen(null)} />
      ) : (
        <EventList onOpen={setOpen} />
      )}
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: '#fff', paddingTop: 24 },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#ddd' },
  tab: { flex: 1, padding: 12, alignItems: 'center' },
  selected: { borderBottomWidth: 3, borderBottomColor: '#0e6b47' },
  tabText: { fontWeight: '600' },
});
