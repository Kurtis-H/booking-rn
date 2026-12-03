/** Detox: the same release build as the Appium suite, on the emulator CI has already booted. */
module.exports = {
  testRunner: {
    args: { $0: 'jest', config: 'e2e-detox/jest.config.js' },
    jest: { setupTimeout: 300000 },
  },
  apps: {
    'android.release': {
      type: 'android.apk',
      binaryPath: 'android/app/build/outputs/apk/release/app-release.apk',
      testBinaryPath: 'android/app/build/outputs/apk/androidTest/release/app-release-androidTest.apk',
      build:
        'cd android && ./gradlew assembleRelease assembleAndroidTest -DtestBuildType=release -PreactNativeArchitectures=x86_64',
    },
  },
  devices: {
    emulator: { type: 'android.attached', device: { adbName: 'emulator-5554' } },
  },
  artifacts: { rootDir: 'e2e-results/detox', plugins: { screenshot: 'failing', log: 'failing' } },
  configurations: {
    'android.emu.release': { device: 'emulator', app: 'android.release' },
  },
};
