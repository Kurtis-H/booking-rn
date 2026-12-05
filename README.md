# booking-rn

[![CI](https://github.com/Kurtis-H/booking-rn/actions/workflows/ci.yml/badge.svg)](https://github.com/Kurtis-H/booking-rn/actions/workflows/ci.yml)

The booking app in React Native (Expo SDK 58, React Native 0.88, TypeScript), tested at two levels:

| Level | Tools | What it covers |
|---|---|---|
| Logic and components | Jest, React Native Testing Library | Prices, search, the seat limit and sold-out rules ([`rules.test.ts`](__tests__/rules.test.ts)), and both screens as a user drives them, including the loading-error state ([`screens.test.tsx`](__tests__/screens.test.tsx)) |
| The real app on a device | Appium 4 (UiAutomator2), WebdriverIO | The release APK on an Android emulator in CI, against the real booking API from [api-performance-lab](https://github.com/Kurtis-H/api-performance-lab) ([`booking.e2e.mjs`](e2e/booking.e2e.mjs)) |
| The contract with the film room API | Pact (pact-js) | What the film room screen's real API client sends and reads, recorded as a contract ([`filmroom.pact.test.ts`](pact/filmroom.pact.test.ts)) that [film-room-dotnet](https://github.com/Kurtis-H/film-room-dotnet) verifies against its running service |
| The same journey, from inside the app | Detox 20 | The same five steps on the same emulator: list, search, open an event, pick seats up to the limit, go back ([`booking.test.js`](e2e-detox/booking.test.js)) |

The app lists events, searches them by name or venue, opens one, and lets a buyer pick up to four seats with a running total. Prices are kept in whole cents, so totals are exact.

The Appium tests find rows and seats by their accessibility labels (Android's `content-desc`), the same text a screen reader announces ("Jazz Night at Eccles Theater, 120 seats left"). If a label goes missing, the device tests fail as well as screen readers.

## Film room

A second tab is an athlete's film on a phone, against [film-room-dotnet](https://github.com/Kurtis-H/film-room-dotnet)'s C# API:
- sign in with a member key (the API's own reason shows if it's refused)
- pick a game
- see its clips with exact timecodes (`1:00.000 to 1:03.000`) and frame counts, filtered by tag

The screen is tested with React Native Testing Library through a fake client ([`filmroom.test.tsx`](__tests__/filmroom.test.tsx)).

The real client ([`filmroom.ts`](src/filmroom.ts)) is tested by contract instead of by a live server. Its Pact tests record each request it makes and the fields it reads. The contract they write ([`pacts/`](pacts/)) is replayed against the running C# service in film-room-dotnet's CI.

This app's CI rebuilds the contract from scratch and makes two checks:
- the committed copy is current
- film-room-dotnet's copy is the same

So neither side can drift without a red build. The contract tests run in plain Node (`npm run pact`), not under jest-expo, whose setup replaces `fetch`.

## Planted bugs, each proven caught

Each bug is switched on with `EXPO_PUBLIC_BUGS` ([`config.ts`](src/config.ts)). CI runs Jest with each one on and requires that **exactly** the tests written for it fail and every other test passes ([`scripts/prove-bugs.mjs`](scripts/prove-bugs.mjs)).

| Bug | The mistake | Caught by |
|---|---|---|
| `price-truncated` | Cents are dropped when a price is shown ($49 instead of $49.99) | 3 tests, including the running total on the event screen |
| `seat-limit` | A fifth seat can be picked | the rule test, and the event screen test |
| `search-case` | Search is case-sensitive | the rule test, and typing in the search box |
| `sold-out-bookable` | A sold-out event can still be opened | the rule test, and the list's disabled row |
| `timecode-rounds` | Clip timecodes are rounded to the second, so 1.5 s shows as 0:02.000 | the two timecode tests, and the film room's clip list |

All 27 Jest tests pass, and with each bug switched on, exactly its own tests fail (checked locally, then in CI).

## Appium and Detox, side by side

Both suites run the same journey on the same emulator in every CI run.

| | Appium + WebdriverIO | Detox |
|---|---|---|
| How it drives the app | From outside, through Android's UI automation (black-box) | From inside the app's process (gray-box) |
| Waiting | Explicit waits for elements | Waits on its own until React Native is idle |
| Finds elements by | Accessibility labels, so a missing label fails the test | `testID` |
| Build it tests | The release APK as shipped (R8-shrunk) | A release build without shrinking, plus Detox's test APK |
| Setup | An npm driver; no change to the app | A config plugin, [`plugins/with-detox.js`](plugins/with-detox.js), adds Detox to the generated native project |
| Time for the 5 steps in CI, including install and launch | 38 s | 25 s |

**Detox found a real bug Appium missed.** After searching, the keyboard stayed open, and the first tap on an event only closed it, because that's React Native's default for lists. Appium's clear-text step closes the keyboard as a side effect, so its tests never saw it. Detox taps the way a person does. The list now sets `keyboardShouldPersistTaps="handled"`, so one tap opens the event.

Two setup lessons, both in [`plugins/with-detox.js`](plugins/with-detox.js):
- The community Detox plugin for Expo only supports SDK 53, so this repo has its own small one.
- Expo SDK 58 shrinks release builds with R8, which stripped classes Detox's test runner takes from the app (`androidx.tracing`, then Kotlin coroutines). Builds made for Detox skip shrinking; the shipped build is still shrunk, and that's the one Appium tests and CI measures.

## Compared with the Flutter app

[booking-mobile](https://github.com/Kurtis-H/booking-mobile) is the same product in Flutter. Both apps are measured the same way in CI:
- the same build: a release APK for x86_64 only;
- the same emulator: API 34, google_apis, 4 cores, 4 GB, the same pinned emulator action;
- the same measurement: 10 cold starts, each one a force-stop and then Android's own `TotalTime` from `am start -W`, after the app has launched once.

| | Flutter ([booking-mobile](https://github.com/Kurtis-H/booking-mobile)) | React Native (this repo) |
|---|---|---|
| Release APK, x86_64 | 19,397,060 bytes (18.5 MiB) | 21,356,544 bytes (20.4 MiB) |
| Cold start, median of 10 | 874 ms (726 to 1,467) | 649 ms (379 to 1,040) |
| Logic and widget tests | `flutter test`: unit, widget, golden and accessibility tests | Jest, React Native Testing Library |
| On-device tests | `integration_test` and Maestro flows | Appium with WebdriverIO, and Detox |
| Native project | Checked in | Generated in CI by `expo prebuild` |

The Flutter APK is about 10% smaller. In this run, the React Native app started faster at the median, but each app's range covers the other's median: on a shared CI emulator, one run of 10 launches each points to "about the same, under a second" more than to a winner. Every CI run measures both again (in each repo's run summary), so a change in either shows up.

## Run it

```bash
npm ci
npm test                        # Jest
npm run prove-bugs              # every planted bug, caught by its own tests
npm run pact                    # the film room contract, written to pacts/

# On a device or emulator, with the booking API running on the host:
npx expo prebuild --platform android
EXPO_PUBLIC_API_URL=http://10.0.2.2:8000 ./android/gradlew -p android assembleRelease
npm run e2e                     # Appium + WebdriverIO
# Detox needs the build made for it:
./android/gradlew -p android assembleRelease assembleAndroidTest -DtestBuildType=release
npm run detox
```
