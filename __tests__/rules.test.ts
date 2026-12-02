import { MAX_SEATS, bookable, formatPrice, search, toggleSeat, total } from '../src/rules';
import { events, seat } from './fixtures';

describe('prices', () => {
  it('shows dollars and cents', () => {
    expect(formatPrice(4999)).toBe('$49.99');
    expect(formatPrice(123456)).toBe('$1,234.56');
    expect(formatPrice(0)).toBe('$0.00');
  });

  it('adds prices in whole cents, so the total is exact', () => {
    // 0.1 + 0.2 style errors can't happen: three $49.99 seats are exactly $149.97.
    expect(formatPrice(total([seat(1, 4999), seat(2, 4999), seat(3, 4999)]))).toBe('$149.97');
  });
});

describe('search', () => {
  it('matches the name or the venue, ignoring case and surrounding spaces', () => {
    expect(search(events, '  jazz ').map((e) => e.id)).toEqual([1]);
    expect(search(events, 'ABRAVANEL').map((e) => e.id)).toEqual([2]);
  });

  it('shows everything for an empty query', () => {
    expect(search(events, '   ')).toHaveLength(events.length);
  });

  it('finds nothing for an unknown word', () => {
    expect(search(events, 'opera')).toEqual([]);
  });
});

describe('picking seats', () => {
  it(`allows at most ${MAX_SEATS} seats`, () => {
    let picked = [1, 2, 3, 4].reduce((acc, id) => toggleSeat(acc, seat(id, 100)), [] as ReturnType<typeof toggleSeat>);
    expect(picked).toHaveLength(MAX_SEATS);
    picked = toggleSeat(picked, seat(5, 100));
    expect(picked.map((s) => s.id)).toEqual([1, 2, 3, 4]);
  });

  it('removes a seat that is picked again', () => {
    const picked = toggleSeat(toggleSeat([], seat(1, 100)), seat(1, 100));
    expect(picked).toEqual([]);
  });
});

describe('sold out', () => {
  it('a sold-out event cannot be booked', () => {
    expect(bookable(events[2])).toBe(false);
    expect(bookable(events[1])).toBe(true);
  });
});
