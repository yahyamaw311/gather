const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // Chaque jeu se charge par require() à l'ouverture : évaluation différée, mais tout reste dans le même paquet (hors ligne).
    files: ['src/games/*/index.ts'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  { ignores: ['dist/*', '.expo/*', 'node_modules/*'] },
]);
