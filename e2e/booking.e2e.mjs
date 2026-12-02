import { $, $$, browser, expect } from '@wdio/globals';

// Rows and seats are found by their accessibility labels (Android's content-desc), the same
// labels a screen reader announces, so these tests also check the app is labelled properly.
// WebdriverIO 10 is strict: $() must match exactly one element, so the "first" selectors
// say instance(0), and $$() is used where every match is wanted.
const events = 'android=new UiSelector().descriptionContains("seats left")';
const firstEvent = 'android=new UiSelector().descriptionContains("seats left").instance(0)';
const seats = 'android=new UiSelector().descriptionStartsWith("Seat ")';
const firstSeat = 'android=new UiSelector().descriptionStartsWith("Seat ").instance(0)';
const text = (value) => `android=new UiSelector().text("${value}")`;

async function openFirstEvent() {
  const row = await $(firstEvent);
  await row.waitForDisplayed({ timeout: 90000 }); // the first launch on a CI emulator is slow
  await row.click();
  await $('~Back to events').waitForDisplayed();
  await $(firstSeat).waitForDisplayed();
}

describe('the booking app on Android, against the real API', () => {
  it('lists events from the booking API', async () => {
    await $(firstEvent).waitForDisplayed({ timeout: 90000 });
    expect((await $$(events)).length).toBeGreaterThan(1);
  });

  it('filters events as you type, and says when nothing matches', async () => {
    const search = await $('~Search events');
    await search.setValue('no such event anywhere');
    await expect($('android=new UiSelector().textStartsWith("No events match")')).toBeDisplayed();
    await search.clearValue();
    await $(firstEvent).waitForDisplayed();
  });

  it('opens an event and keeps a running total of the picked seats', async () => {
    await openFirstEvent();
    await expect($('~Total $0.00')).toBeDisplayed();

    const shown = await $$(seats);
    await shown[0].click();
    await shown[1].click();

    await expect($(text('2 of 4 seats'))).toBeDisplayed();
    const total = await $('android=new UiSelector().descriptionStartsWith("Total ")').getAttribute('content-desc');
    expect(total).toMatch(/^Total \$\d[\d,]*\.\d{2}$/);
    expect(total).not.toBe('Total $0.00');
  });

  it('stops at four seats', async () => {
    const shown = await $$(seats);
    for (const seat of shown.slice(2, 5)) {
      await seat.click(); // seats 3, 4 and 5; two were picked in the last test
    }
    await expect($(text('4 of 4 seats'))).toBeDisplayed();
  });

  it('goes back to the list', async () => {
    await $('~Back to events').click();
    await expect($('~Search events')).toBeDisplayed();
    await browser.saveScreenshot('./e2e-results/event-list.png');
  });
});
