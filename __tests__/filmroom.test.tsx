import { render, screen, userEvent } from '@testing-library/react-native';
import type { Clip, FilmRoom as Client, Game } from '../src/filmroom';
import { FilmRoom } from '../src/screens/FilmRoom';

const eagles: Game = { id: 7, opponent: 'Eagles', playedOn: '2026-11-21', durationMs: 5_400_000, fpsNumerator: 30_000, fpsDenominator: 1_001 };
const steal: Clip = { id: 1, gameId: 7, title: 'Steal', startMs: 1_500, endMs: 4_250, startFrame: 44, endFrame: 127, frameCount: 83, tags: ['turnover'] };
const lob: Clip = { id: 2, gameId: 7, title: 'Lob', startMs: 60_000, endMs: 63_000, startFrame: 1798, endFrame: 1888, frameCount: 90, tags: ['fast break', 'transition'] };

function fakeClient(overrides: Partial<Client> = {}): Client {
  return {
    me: async () => ({ memberId: 3, teamId: 1, role: 'athlete' }),
    games: async () => [eagles],
    clips: async (_gameId, tag) => (tag ? [steal, lob].filter((c) => c.tags.includes(tag)) : [steal, lob]),
    ...overrides,
  };
}

async function signIn(client: Client) {
  const user = userEvent.setup();
  const connectTo = jest.fn(() => client);
  await render(<FilmRoom connectTo={connectTo} />);
  await user.type(screen.getByLabelText('API key'), '  athlete-key ');
  await user.press(screen.getByRole('button', { name: 'Sign in' }));
  return { user, connectTo };
}

describe('the film room', () => {
  it('signs in with the key, trimmed, and lists the team\'s games', async () => {
    const { connectTo } = await signIn(fakeClient());
    expect(connectTo).toHaveBeenCalledWith('athlete-key');
    expect(await screen.findByText('Athlete')).toBeOnTheScreen();
    // The games come in their own request, after the athlete: wait for them
    // (getByRole here failed about 1 run in 9 under load).
    expect(await screen.findByRole('button', { name: 'Eagles, 2026-11-21' })).toBeOnTheScreen();
  });

  it('shows the API\'s reason when the key is refused', async () => {
    await signIn(fakeClient({ me: () => Promise.reject(new Error('The film room answered 401: Send a valid API key in X-Api-Key.')) }));
    expect(await screen.findByRole('alert')).toHaveTextContent('The film room answered 401: Send a valid API key in X-Api-Key.');
    expect(screen.queryByText('Games')).toBeNull();
  });

  it('can\'t sign in without a key', async () => {
    await render(<FilmRoom connectTo={jest.fn()} />);
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeDisabled();
  });

  it('shows a game\'s clips with exact timecodes and frame counts', async () => {
    const { user } = await signIn(fakeClient());
    await user.press(await screen.findByRole('button', { name: 'Eagles, 2026-11-21' }));
    expect(await screen.findByTestId('game-meta')).toHaveTextContent('1:30:00.000 at 29.97 fps');
    expect(await screen.findByLabelText('Steal, 0:01.500 to 0:04.250, 83 frames')).toBeOnTheScreen();
    expect(screen.getByLabelText('Lob, 1:00.000 to 1:03.000, 90 frames')).toBeOnTheScreen();
    expect(screen.getByText('90 frames, fast break, transition')).toBeOnTheScreen();
  });

  it('filters clips by tag through the API', async () => {
    const clips = jest.fn(async (_gameId: number, tag?: string) => (tag === 'turnover' ? [steal] : [steal, lob]));
    const { user } = await signIn(fakeClient({ clips }));
    await user.press(await screen.findByRole('button', { name: 'Eagles, 2026-11-21' }));
    await screen.findByText('Lob');
    await user.type(screen.getByLabelText('Filter by tag'), ' turnover ', { submitEditing: true });
    expect(clips).toHaveBeenLastCalledWith(7, 'turnover');
    expect(await screen.findByText('Steal')).toBeOnTheScreen();
    expect(screen.queryByText('Lob')).toBeNull();
  });

  it('says so when no clip matches', async () => {
    const { user } = await signIn(fakeClient({ clips: async () => [] }));
    await user.press(await screen.findByRole('button', { name: 'Eagles, 2026-11-21' }));
    expect(await screen.findByTestId('no-clips')).toHaveTextContent('No clips match.');
  });

  it('says so when the team has no games', async () => {
    await signIn(fakeClient({ games: async () => [] }));
    expect(await screen.findByTestId('no-games')).toHaveTextContent('No games yet. A coach adds them.');
  });
});
