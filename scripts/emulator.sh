#!/usr/bin/env bash
# Runs on the booted emulator in CI: the Appium and Detox suites, then how long the app takes to start.
set -euo pipefail

# Don't let a slow system app's "isn't responding" dialog cover the screen.
adb shell settings put global hide_error_dialogs 1 || true

mkdir -p e2e-results

# The same journey twice: Appium drives the app from outside (black-box, UiAutomator2), and
# Detox from inside the app's process (gray-box, waits for React Native to be idle).
start=$(date +%s)
APK=dist/app-release.apk npx wdio run wdio.conf.mjs
appium_s=$(( $(date +%s) - start ))

# Cold start of the shipped (R8-shrunk) build, before Detox installs its own build: three
# times force-stop, launch, and read Android's own measurement.
{
  echo "## Cold start (release build as shipped, CI emulator)"
  echo
  echo "| Run | TotalTime (ms) |"
  echo "|---|---:|"
  for run in 1 2 3; do
    adb shell am force-stop dev.kurtis.bookingrn
    sleep 2
    ms=$(adb shell am start -W -n dev.kurtis.bookingrn/.MainActivity | tr -d '\r' | awk -F': ' '/TotalTime/ {print $2}')
    echo "| $run | $ms |"
  done
} | tee e2e-results/startup.md

# Appium's UiAutomator2 server keeps running after its suite, holding the device's UI
# automation connection; stop it so Detox's own instrumentation can start.
for pkg in io.appium.uiautomator2.server.test io.appium.uiautomator2.server io.appium.settings; do
  adb shell am force-stop "$pkg" || true
done
adb logcat -c || true

start=$(date +%s)
if ! npx detox test -c android.emu.release --headless --record-logs failing; then
  echo "--- Device log: crashes, the test runner and Detox"
  adb logcat -d | grep -E 'AndroidRuntime|TestRunner|Instrumentation|Detox|FATAL' | tail -n 80 || true
  exit 1
fi
detox_s=$(( $(date +%s) - start ))

{
  echo "## The same journey, two tools (wall time including app install and launch)"
  echo
  echo "| Tool | Tests | Seconds |"
  echo "|---|---:|---:|"
  echo "| Appium + WebdriverIO | 5 | $appium_s |"
  echo "| Detox | 5 | $detox_s |"
  echo
} | tee e2e-results/suites.md

