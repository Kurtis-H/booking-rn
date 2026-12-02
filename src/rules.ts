import type { Event, Seat } from './api';
import { bugOn } from './config';

/** A buyer can pick at most this many seats at once, as on the web and Flutter apps. */
export const MAX_SEATS = 4;

/** "$1,234.50" from cents. Prices are kept in whole cents so sums are exact. */
export function formatPrice(cents: number): string {
  const dollars = bugOn('price-truncated') ? Math.floor(cents / 100) : cents / 100;
  return dollars.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function total(seats: Seat[]): number {
  return seats.reduce((sum, seat) => sum + seat.price_cents, 0);
}

/** Events whose name or venue contains the query, ignoring case and surrounding spaces. */
export function search(events: Event[], query: string): Event[] {
  const needle = bugOn('search-case') ? query.trim() : query.trim().toLowerCase();
  if (needle === '') {
    return events;
  }
  return events.filter((event) => {
    const haystack = `${event.name} ${event.venue}`;
    return (bugOn('search-case') ? haystack : haystack.toLowerCase()).includes(needle);
  });
}

/** Adds or removes a seat. Adding past the limit leaves the selection as it was. */
export function toggleSeat(selected: Seat[], seat: Seat): Seat[] {
  if (selected.some((s) => s.id === seat.id)) {
    return selected.filter((s) => s.id !== seat.id);
  }
  const limit = bugOn('seat-limit') ? MAX_SEATS + 1 : MAX_SEATS;
  return selected.length >= limit ? selected : [...selected, seat];
}

/** Whether an event can still be booked. */
export function bookable(event: Event): boolean {
  return bugOn('sold-out-bookable') || event.available_seats > 0;
}
