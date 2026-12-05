import { filmRoomUrl } from './config';

/** What the film room API (film-room-dotnet) returns, as far as this app reads it. */
export type Me = { memberId: number; teamId: number; role: 'coach' | 'athlete' };

export type Game = {
  id: number;
  opponent: string;
  playedOn: string;
  durationMs: number;
  fpsNumerator: number;
  fpsDenominator: number;
};

export type Clip = {
  id: number;
  gameId: number;
  title: string;
  startMs: number;
  endMs: number;
  startFrame: number;
  endFrame: number;
  frameCount: number;
  tags: string[];
};

export type FilmRoom = {
  me(): Promise<Me>;
  games(): Promise<Game[]>;
  clips(gameId: number, tag?: string): Promise<Clip[]>;
};

/** A client for one member's key. Errors carry the API's own reason, so the screen can show it. */
export function connect(apiKey: string, baseUrl: string = filmRoomUrl()): FilmRoom {
  async function get<T>(path: string): Promise<T> {
    const response = await fetch(baseUrl + path, { headers: { Accept: 'application/json', 'X-Api-Key': apiKey } });
    if (!response.ok) {
      let detail = '';
      try {
        detail = ((await response.json()) as { detail?: string }).detail ?? '';
      } catch {
        // Not a problem-details body; the status alone will do.
      }
      throw new Error(`The film room answered ${response.status}${detail ? `: ${detail}` : ''}`);
    }
    return (await response.json()) as T;
  }

  return {
    me: () => get<Me>('/me'),
    games: () => get<Game[]>('/games'),
    clips: (gameId, tag) => get<Clip[]>(`/games/${gameId}/clips${tag ? `?tag=${encodeURIComponent(tag)}` : ''}`),
  };
}
