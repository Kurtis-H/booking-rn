import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { type Clip, type FilmRoom as Client, type Game, type Me, connect } from '../filmroom';
import { frameRate, timecode } from '../timecode';

type Props = { connectTo?: (apiKey: string) => Client };

/** An athlete's film on a phone: sign in with a key, pick a game, watch its clips by tag. */
export function FilmRoom({ connectTo = connect }: Props) {
  const [key, setKey] = useState('');
  const [client, setClient] = useState<Client | null>(null);
  const [me, setMe] = useState<Me | null>(null);
  const [games, setGames] = useState<Game[] | null>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [clips, setClips] = useState<Clip[] | null>(null);
  const [tag, setTag] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const signIn = useCallback(async () => {
    setError(null);
    setBusy(true);
    const next = connectTo(key.trim());
    try {
      const who = await next.me();
      const list = await next.games();
      setClient(next);
      setMe(who);
      setGames(list);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }, [connectTo, key]);

  const openGame = useCallback(
    async (picked: Game, filter = '') => {
      if (!client) return;
      setGame(picked);
      setClips(null);
      setError(null);
      try {
        setClips(await client.clips(picked.id, filter.trim() || undefined));
      } catch (e) {
        setError((e as Error).message);
      }
    },
    [client],
  );

  const signOut = () => {
    setClient(null);
    setMe(null);
    setGames(null);
    setGame(null);
    setClips(null);
    setKey('');
    setTag('');
  };

  if (!client || !me || !games) {
    return (
      <View style={styles.screen}>
        <Text accessibilityRole="header" style={styles.title}>
          Film room
        </Text>
        <TextInput
          testID="film-key"
          accessibilityLabel="API key"
          placeholder="Your film room key"
          value={key}
          onChangeText={setKey}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.input}
        />
        <Pressable
          testID="film-sign-in"
          accessibilityRole="button"
          accessibilityState={{ disabled: busy || !key.trim() }}
          disabled={busy || !key.trim()}
          onPress={signIn}
          style={[styles.button, (busy || !key.trim()) && styles.disabled]}
        >
          <Text style={styles.buttonText}>Sign in</Text>
        </Pressable>
        {busy && <ActivityIndicator accessibilityLabel="Signing in" />}
        {error && (
          <Text testID="film-error" accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        )}
      </View>
    );
  }

  const bar = (
    <View style={styles.bar}>
      <Text testID="film-role">{me.role === 'coach' ? 'Coach' : 'Athlete'}</Text>
      <Pressable accessibilityRole="button" onPress={signOut}>
        <Text style={styles.link}>Sign out</Text>
      </Pressable>
    </View>
  );

  if (!game) {
    return (
      <View style={styles.screen}>
        {bar}
        <Text accessibilityRole="header" style={styles.title}>
          Games
        </Text>
        {games.length === 0 ? (
          <Text testID="no-games">No games yet. A coach adds them.</Text>
        ) : (
          <FlatList
            data={games}
            keyExtractor={(g) => String(g.id)}
            renderItem={({ item }) => (
              <Pressable
                testID={`game-${item.id}`}
                accessibilityRole="button"
                accessibilityLabel={`${item.opponent}, ${item.playedOn}`}
                onPress={() => openGame(item)}
                style={styles.row}
              >
                <Text style={styles.rowTitle}>{item.opponent}</Text>
                <Text style={styles.muted}>{item.playedOn}</Text>
              </Pressable>
            )}
          />
        )}
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {bar}
      <Pressable accessibilityRole="button" onPress={() => setGame(null)}>
        <Text style={styles.link}>All games</Text>
      </Pressable>
      <Text accessibilityRole="header" style={styles.title}>
        {game.opponent}, {game.playedOn}
      </Text>
      <Text testID="game-meta" style={styles.muted}>
        {timecode(game.durationMs)} at {frameRate(game.fpsNumerator, game.fpsDenominator)}
      </Text>
      <TextInput
        testID="tag-filter"
        accessibilityLabel="Filter by tag"
        placeholder="turnover"
        value={tag}
        onChangeText={setTag}
        onSubmitEditing={() => openGame(game, tag)}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.input}
      />
      {error && (
        <Text testID="film-error" accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      )}
      {!clips && !error && <ActivityIndicator accessibilityLabel="Loading clips" />}
      {clips && clips.length === 0 && <Text testID="no-clips">No clips match.</Text>}
      {clips && (
        <FlatList
          data={clips}
          keyExtractor={(c) => String(c.id)}
          renderItem={({ item }) => {
            const span = `${timecode(item.startMs)} to ${timecode(item.endMs)}`;
            return (
              <View
                testID={`clip-${item.id}`}
                accessible
                accessibilityLabel={`${item.title}, ${span}, ${item.frameCount} frames`}
                style={styles.row}
              >
                <Text style={styles.rowTitle}>{item.title}</Text>
                <Text>{span}</Text>
                <Text style={styles.muted}>
                  {item.frameCount} frames{item.tags.length ? `, ${item.tags.join(', ')}` : ''}
                </Text>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, gap: 8 },
  title: { fontSize: 22, fontWeight: '600' },
  bar: { flexDirection: 'row', justifyContent: 'space-between' },
  input: { borderWidth: 1, borderColor: '#5b6660', borderRadius: 4, padding: 10, fontSize: 16 },
  button: { backgroundColor: '#0e6b47', padding: 12, borderRadius: 4, alignItems: 'center' },
  disabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontWeight: '600' },
  link: { color: '#0e6b47', fontWeight: '600', paddingVertical: 4 },
  row: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#d5dbd6' },
  rowTitle: { fontSize: 16, fontWeight: '600' },
  muted: { color: '#5b6660' },
  error: { color: '#b3261e', fontWeight: '600' },
});
