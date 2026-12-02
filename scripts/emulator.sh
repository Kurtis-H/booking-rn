#!/usr/bin/env bash
# Runs on the booted emulator in CI: the Appium suite, then how long the app takes to start.
set -euo pipefail

# Don't let a slow system app's "isn't responding" dialog cover the screen.
adb shell settings put global hide_error_dialogs 1 || true

npx wdio run wdio.conf.mjs

# Cold start, three times: force-stop, launch, and read Android's own measurement.
mkdir -p e2e-results
{
  echo "## Cold start (release build, CI emulator)"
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
