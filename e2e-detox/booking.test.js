/* global device, element, by, waitFor, expect */
// The same journey as the Appium suite (e2e/booking.e2e.mjs), in Detox. Detox runs inside the
// app's process (gray-box): it waits for React Native to be idle on its own, so there are no
// explicit waits after taps, and it finds elements by testID.

const firstEvent = () => element(by.id(/^event-\d+$/)).atIndex(0);
const seat = (index) => element(by.id(/^seat-\d+$/)).atIndex(index);

describe('the booking app on Android, against the real API (Detox)', () => {
  beforeAll(async () => {
    await device.launchApp({ newInstance: true });
  });

  it('lists events from the booking API', async () => {
    await waitFor(firstEvent()).toBeVisible().withTimeout(90000); // the API call is the only wait
  });

  it('filters events as you type, and says when nothing matches', async () => {
    await element(by.id('search')).typeText('no such event anywhere');
    await expect(element(by.id('no-matches'))).toBeVisible();
    await element(by.id('search')).clearText();
    await expect(firstEvent()).toBeVisible();
  });

  it('opens an event and keeps a running total of the picked seats', async () => {
    await firstEvent().tap();
    await waitFor(seat(0)).toBeVisible().withTimeout(30000);
    await expect(element(by.id('total'))).toHaveText('$0.00');

    await seat(0).tap();
    await seat(1).tap();
    await expect(element(by.id('selection-count'))).toHaveText('2 of 4 seats');
    await expect(element(by.id('total'))).not.toHaveText('$0.00');
  });

  it('stops at four seats', async () => {
    for (const index of [2, 3, 4]) {
      await seat(index).tap();
    }
    await expect(element(by.id('selection-count'))).toHaveText('4 of 4 seats');
  });

  it('goes back to the list', async () => {
    await element(by.id('back')).tap();
    await expect(element(by.id('search'))).toBeVisible();
  });
});
