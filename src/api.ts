import { apiUrl } from './config';

export type Event = {
  id: number;
  name: string;
  venue: string;
  starts_at: string;
  available_seats: number;
};

export type Seat = {
  id: number;
  label: string;
  price_cents: number;
  section: string;
  row: string;
  number: number | null;
};

async function get<T>(path: string): Promise<T> {
  const response = await fetch(apiUrl() + path, { headers: { Accept: 'application/json' } });
  if (!response.ok) {
    throw new Error(`The booking service answered ${response.status}`);
  }
  return (await response.json()) as T;
}

export async function fetchEvents(): Promise<Event[]> {
  const page = await get<{ items: Event[] }>('/events?limit=50');
  return page.items;
}

export async function fetchEvent(id: number): Promise<Event> {
  return get<Event>(`/events/${id}`);
}

export async function fetchAvailableSeats(id: number): Promise<Seat[]> {
  const page = await get<{ items: Seat[] }>(`/events/${id}/seats?status=available&limit=100`);
  return page.items;
}
