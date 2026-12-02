import { render, screen, userEvent } from '@testing-library/react-native';
import { EventList } from '../src/screens/EventList';
import { EventScreen } from '../src/screens/EventScreen';
import { events, seats } from './fixtures';

describe('the event list', () => {
  it('shows every event with the seats left', async () => {
    await render(<EventList onOpen={jest.fn()} load={async () => events} />);
    expect(await screen.findByText('Jazz Night')).toBeOnTheScreen();
    expect(screen.getByText('120 seats left')).toBeOnTheScreen();
  });

  it('filters as you type', async () => {
    const user = userEvent.setup();
    await render(<EventList onOpen={jest.fn()} load={async () => events} />);
    await user.type(await screen.findByLabelText('Search events'), 'SYMPHONY');
    expect(screen.getByText('Utah Symphony')).toBeOnTheScreen();
    expect(screen.queryByText('Jazz Night')).toBeNull();
  });

  it('says so when nothing matches', async () => {
    const user = userEvent.setup();
    await render(<EventList onOpen={jest.fn()} load={async () => events} />);
    await user.type(await screen.findByLabelText('Search events'), 'opera');
    expect(screen.getByTestId('no-matches')).toHaveTextContent('No events match "opera".');
  });

  it('marks a sold-out event, and it cannot be opened', async () => {
    const user = userEvent.setup();
    const onOpen = jest.fn();
    await render(<EventList onOpen={onOpen} load={async () => events} />);
    const row = await screen.findByLabelText('Comedy Hour at Wiseguys, sold out');
    expect(row).toBeDisabled();
    await user.press(row);
    expect(onOpen).not.toHaveBeenCalled();
  });

  it('opens an event', async () => {
    const user = userEvent.setup();
    const onOpen = jest.fn();
    await render(<EventList onOpen={onOpen} load={async () => events} />);
    await user.press(await screen.findByLabelText('Jazz Night at Eccles Theater, 120 seats left'));
    expect(onOpen).toHaveBeenCalledWith(events[0]);
  });

  it('explains a failed load instead of spinning forever', async () => {
    await render(
      <EventList onOpen={jest.fn()} load={() => Promise.reject(new Error('The booking service answered 503'))} />,
    );
    expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't load events. The booking service answered 503");
  });
});

describe('an event', () => {
  it('keeps a running total of the picked seats', async () => {
    const user = userEvent.setup();
    await render(<EventScreen event={events[0]} onBack={jest.fn()} load={async () => seats} />);
    await user.press(await screen.findByTestId('seat-1'));
    await user.press(screen.getByTestId('seat-4'));
    expect(screen.getByTestId('total')).toHaveTextContent('$75.49');
    expect(screen.getByTestId('selection-count')).toHaveTextContent('2 of 4 seats');
  });

  it('stops at four seats', async () => {
    const user = userEvent.setup();
    await render(<EventScreen event={events[0]} onBack={jest.fn()} load={async () => seats} />);
    for (const id of [1, 2, 3, 4, 5]) {
      await user.press(await screen.findByTestId(`seat-${id}`));
    }
    expect(screen.getByTestId('selection-count')).toHaveTextContent('4 of 4 seats');
    expect(screen.getByTestId('seat-5')).not.toBeChecked();
  });

  it('goes back', async () => {
    const user = userEvent.setup();
    const onBack = jest.fn();
    await render(<EventScreen event={events[0]} onBack={onBack} load={async () => seats} />);
    await user.press(screen.getByLabelText('Back to events'));
    expect(onBack).toHaveBeenCalled();
  });
});
