/**
 * The contract this app needs from the film room API, written as Pact interactions.
 *
 * Each test runs the app's real client (src/filmroom.ts) against Pact's mock
 * server, so the contract is exactly what the app sends and reads, no more.
 * The pact file it writes (pacts/) is what film-room-dotnet verifies against
 * the real service: if the API changes a field this app reads, its build fails.
 */
import path from 'node:path';
import { MatchersV3, PactV4 } from '@pact-foundation/pact';
import { connect } from '../src/filmroom';

const { eachLike, integer, like, regex, fromProviderState } = MatchersV3;

const pact = new PactV4({
  consumer: 'booking-rn',
  provider: 'film-room-dotnet',
  dir: path.resolve(__dirname, '..', 'pacts'),
  logLevel: 'warn',
});

// The provider sets this key up for each state; any real key works the same.
const KEY = 'pact-athlete-key';
const STATE = 'an athlete on a team with a game that has a clip tagged turnover';

const game = {
  id: integer(7),
  opponent: like('Eagles'),
  playedOn: regex(/^\d{4}-\d{2}-\d{2}$/, '2026-11-21'),
  durationMs: integer(5_400_000),
  fpsNumerator: integer(30_000),
  fpsDenominator: integer(1_001),
};

const clip = {
  id: integer(1),
  gameId: integer(7),
  title: like('Steal'),
  startMs: integer(1_500),
  endMs: integer(4_250),
  startFrame: integer(44),
  endFrame: integer(127),
  frameCount: integer(83),
  tags: eachLike('turnover'),
};

describe('the film room API, as booking-rn uses it', () => {
  it('says who a key belongs to', () =>
    pact
      .addInteraction()
      .given(STATE)
      .uponReceiving('a request for who this key is')
      .withRequest('GET', '/me', (b) => b.headers({ 'X-Api-Key': KEY, Accept: 'application/json' }))
      .willRespondWith(200, (b) =>
        b.jsonBody({ memberId: integer(3), teamId: integer(1), role: regex(/^(coach|athlete)$/, 'athlete') }),
      )
      .executeTest(async (server) => {
        const me = await connect(KEY, server.url).me();
        expect(me.role).toBe('athlete');
      }));

  it('lists the team\'s games', () =>
    pact
      .addInteraction()
      .given(STATE)
      .uponReceiving('a request for the team\'s games')
      .withRequest('GET', '/games', (b) => b.headers({ 'X-Api-Key': KEY, Accept: 'application/json' }))
      .willRespondWith(200, (b) => b.jsonBody(eachLike(game)))
      .executeTest(async (server) => {
        const games = await connect(KEY, server.url).games();
        expect(games[0].fpsDenominator).toBe(1_001);
      }));

  it('lists a game\'s clips by tag', () =>
    pact
      .addInteraction()
      .given(STATE)
      .uponReceiving('a request for a game\'s clips tagged turnover')
      .withRequest('GET', fromProviderState('/games/${gameId}/clips', '/games/7/clips'), (b) =>
        b.query({ tag: 'turnover' }).headers({ 'X-Api-Key': KEY, Accept: 'application/json' }),
      )
      .willRespondWith(200, (b) => b.jsonBody(eachLike(clip)))
      .executeTest(async (server) => {
        const clips = await connect(KEY, server.url).clips(7, 'turnover');
        expect(clips[0].frameCount).toBe(83);
        expect(clips[0].tags).toContain('turnover');
      }));

  it('explains a refused key', () =>
    pact
      .addInteraction()
      .uponReceiving('a request with a key that isn\'t valid')
      .withRequest('GET', '/me', (b) => b.headers({ 'X-Api-Key': 'not-a-real-key', Accept: 'application/json' }))
      .willRespondWith(401, (b) =>
        b.headers({ 'Content-Type': regex(/^application\/problem\+json/, 'application/problem+json') })
          .jsonBody({ detail: like('Send a valid API key in X-Api-Key.') }),
      )
      .executeTest(async (server) => {
        await expect(connect('not-a-real-key', server.url).me()).rejects.toThrow(
          'The film room answered 401: Send a valid API key in X-Api-Key.',
        );
      }));
});
