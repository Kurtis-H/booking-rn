import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import type { Event } from './src/api';
import { EventList } from './src/screens/EventList';
import { EventScreen } from './src/screens/EventScreen';

/** Two screens, so no navigation library: the open event, or the list. */
export default function App() {
  const [open, setOpen] = useState<Event | null>(null);
  return (
    <SafeAreaView style={styles.app}>
      {open ? <EventScreen event={open} onBack={() => setOpen(null)} /> : <EventList onOpen={setOpen} />}
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ app: { flex: 1, backgroundColor: '#fff', paddingTop: 24 } });
