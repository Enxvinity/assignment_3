// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // The import resolver cannot follow the "@/" alias when the project folder
    // has brackets in its name, so every alias import was flagged. tsc already
    // fails on any import it cannot find, so this check adds nothing for TS.
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      'import/no-unresolved': 'off',
    },
  },
]);
