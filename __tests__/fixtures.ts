import type { Event, Seat } from '../src/api';

export const events: Event[] = [
  { id: 1, name: 'Jazz Night', venue: 'Eccles Theater', starts_at: '2027-01-10T19:00:00Z', available_seats: 120 },
  { id: 2, name: 'Utah Symphony', venue: 'Abravanel Hall', starts_at: '2027-01-12T19:30:00Z', available_seats: 8 },
  { id: 3, name: 'Comedy Hour', venue: 'Wiseguys', starts_at: '2027-01-14T20:00:00Z', available_seats: 0 },
];

export function seat(id: number, priceCents: number, section = 'Orchestra'): Seat {
  return { id, label: `A${id}`, price_cents: priceCents, section, row: 'A', number: id };
}

export const seats: Seat[] = [seat(1, 4999), seat(2, 4999), seat(3, 4999), seat(4, 2550, 'Balcony'), seat(5, 2550, 'Balcony')];
