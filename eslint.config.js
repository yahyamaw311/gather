const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // Chaque jeu se charge par require() à l'ouverture : évaluation différée, mais tout reste dans le même paquet (hors ligne).
    files: ['src/games/*/index.ts'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  {
    files: ['src/**/*.tsx'],
    ignores: ['src/core/ui/Enter.tsx'],
    rules: {
      'no-restricted-syntax': ['error', {
        selector: "JSXOpeningElement[name.object.name='Animated'] > JSXAttribute[name.name=/^(entering|exiting)$/]",
        message: 'Utiliser <Enter> : sinon la vue reste invisible quand Android supprime les animations.',
      }],
    },
  },
  { ignores: ['dist/*', '.expo/*', 'node_modules/*'] },
]);
