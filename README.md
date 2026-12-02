# booking-rn

[![CI](https://github.com/Kurtis-H/booking-rn/actions/workflows/ci.yml/badge.svg)](https://github.com/Kurtis-H/booking-rn/actions/workflows/ci.yml)

The booking app in React Native (Expo SDK 58, React Native 0.88, TypeScript), tested at two levels:

| Level | Tools | What it covers |
|---|---|---|
| Logic and components | Jest, React Native Testing Library | Prices, search, the seat limit and sold-out rules ([`rules.test.ts`](__tests__/rules.test.ts)), and both screens as a user drives them, including the loading-error state ([`screens.test.tsx`](__tests__/screens.test.tsx)) |
| The real app on a device | Appium 4 (UiAutomator2), WebdriverIO | The release APK on an Android emulator in CI, against the real booking API from [api-performance-lab](https://github.com/Kurtis-H/api-performance-lab) ([`booking.e2e.mjs`](e2e/booking.e2e.mjs)) |

The app lists events, searches them by name or venue, opens one, and lets a buyer pick up to four seats with a running total. Prices are kept in whole cents, so totals are exact.

The Appium tests find rows and seats by their accessibility labels (Android's `content-desc`), the same text a screen reader announces ("Jazz Night at Eccles Theater, 120 seats left"). If a label goes missing, the device tests fail as well as screen readers.

## Planted bugs, each proven caught

Each bug is switched on with `EXPO_PUBLIC_BUGS` ([`config.ts`](src/config.ts)). CI runs Jest with each one on and requires that **exactly** the tests written for it fail and every other test passes ([`scripts/prove-bugs.mjs`](scripts/prove-bugs.mjs)).

| Bug | The mistake | Caught by |
|---|---|---|
| `price-truncated` | Cents are dropped when a price is shown ($49 instead of $49.99) | 3 tests, including the running total on the event screen |
| `seat-limit` | A fifth seat can be picked | the rule test, and the event screen test |
| `search-case` | Search is case-sensitive | the rule test, and typing in the search box |
| `sold-out-bookable` | A sold-out event can still be opened | the rule test, and the list's disabled row |

All 17 Jest tests pass, and with each bug switched on, exactly its own tests fail (checked locally, then in CI).

## Compared with the Flutter app

[booking-mobile](https://github.com/Kurtis-H/booking-mobile) is the same product in Flutter. Both run on the same CI emulator (API 34, 4 cores, 4 GB) against the same API.

| | Flutter ([booking-mobile](https://github.com/Kurtis-H/booking-mobile)) | React Native (this repo) |
|---|---|---|
| Logic and widget tests | `flutter test`: unit, widget, golden and accessibility tests | Jest, React Native Testing Library |
| On-device tests | `integration_test` and Maestro flows | Appium (UiAutomator2) with WebdriverIO |
| Native project | Checked in | Generated in CI by `expo prebuild` (continuous native generation) |

This repo's CI measures the release APK's size and its cold-start time on the emulator (Android's own `am start -W`), and reports both in the run summary. From the first passing run:

| Measure | React Native release build |
|---|---|
| APK size | 21 MB (x86_64 only) |
| Cold start, 3 launches | 691 ms, 659 ms, 589 ms |
| Appium suite | 5 of 5 tests pass, in 10.9 s |

The Flutter side of the comparison needs the same measurements from booking-mobile's CI, which doesn't record them yet.

## Run it

```bash
npm ci
npm test                        # Jest
npm run prove-bugs              # every planted bug, caught by its own tests

# On a device or emulator, with the booking API running on the host:
npx expo prebuild --platform android
EXPO_PUBLIC_API_URL=http://10.0.2.2:8000 ./android/gradlew -p android assembleRelease
npm run e2e                     # Appium + WebdriverIO
```
