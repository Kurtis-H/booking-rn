// Appium + WebdriverIO: the release APK on an Android emulator, against the real booking API.
export const config = {
  runner: 'local',
  port: 4723,
  specs: ['./e2e/**/*.e2e.mjs'],
  maxInstances: 1,
  capabilities: [
    {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:app': process.env.APK ?? './android/app/build/outputs/apk/release/app-release.apk',
      'appium:appWaitActivity': '*',
      'appium:autoGrantPermissions': true,
      'appium:newCommandTimeout': 240,
      // CI emulators are slow to install the UiAutomator2 server the first time.
      'appium:uiautomator2ServerInstallTimeout': 120000,
      'appium:adbExecTimeout': 120000,
    },
  ],
  logLevel: 'warn',
  framework: 'mocha',
  mochaOpts: { timeout: 180000 },
  waitforTimeout: 30000,
  reporters: ['spec', ['junit', { outputDir: './e2e-results' }]],
  services: [['appium', { command: './node_modules/.bin/appium' }]],
};
