/** Jest settings for Detox only; the unit tests use package.json's jest-expo preset. */
module.exports = {
  rootDir: '..',
  testMatch: ['<rootDir>/e2e-detox/**/*.test.js'],
  testTimeout: 180000,
  maxWorkers: 1,
  globalSetup: 'detox/runners/jest/globalSetup',
  globalTeardown: 'detox/runners/jest/globalTeardown',
  reporters: ['detox/runners/jest/reporter', ['jest-junit', { outputDirectory: 'e2e-results', outputName: 'detox-junit.xml' }]],
  testEnvironment: 'detox/runners/jest/testEnvironment',
  verbose: true,
};
