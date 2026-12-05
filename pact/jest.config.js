// The contract tests talk HTTP to Pact's mock server, not to React Native, so they
// run in plain Node with real fetch: no jest-expo (its setup swaps in Expo's fetch)
// and only the Babel they need (TypeScript out, CommonJS for Jest).
module.exports = {
  rootDir: '..',
  testMatch: ['<rootDir>/pact/**/*.pact.test.ts'],
  testEnvironment: 'node',
  transform: {
    '^.+\\.tsx?$': [
      'babel-jest',
      { babelrc: false, configFile: false, presets: ['@babel/preset-typescript'], plugins: ['@babel/plugin-transform-modules-commonjs'] },
    ],
  },
  testTimeout: 30000,
};
