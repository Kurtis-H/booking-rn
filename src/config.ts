/**
 * Build-time settings. Expo inlines EXPO_PUBLIC_* variables when the app is bundled, so a CI
 * build can point at the API it starts (10.0.2.2 is the host machine, seen from the emulator).
 */
export function apiUrl(): string {
  return process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:8000';
}

/** The film room API (film-room-dotnet); its default port, seen from the emulator. */
export function filmRoomUrl(): string {
  return process.env.EXPO_PUBLIC_FILMROOM_URL ?? 'http://10.0.2.2:5080';
}

/** Planted bugs, comma-separated in EXPO_PUBLIC_BUGS. Each is proven caught by its tests. */
export type Bug = 'price-truncated' | 'seat-limit' | 'search-case' | 'sold-out-bookable' | 'timecode-rounds';

export function bugOn(bug: Bug): boolean {
  return (process.env.EXPO_PUBLIC_BUGS ?? '')
    .split(',')
    .map((name: string) => name.trim())
    .includes(bug);
}
