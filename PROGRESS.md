# Avancement

| Phase | État |
|---|---|
| 1. Projet, architecture, DESIGN.md, hub, joueurs, audio, réglages | Fait |
| 2. Faux Frère (imposteur) | Fait |
| 3. Valbrume (loup-garou) | Fait |
| 4. Double Fond (undercover) et Terra Incognito (espion) | Fait |
| 5. Tête d'affiche (front), BZZT ! (interdits), Les Trois Coups (mimes) | Fait |
| 6. Tourne-Minuit (action ou vérité) et L'Île Jamais (je n'ai jamais) | Fait |
| 7. Passe finale, documentation, vérifications | Fait |

## Reste à faire
- Rien dans le code. Sur un vrai téléphone : inclinaison de Tête d'affiche, sons, voix du narrateur, vibrations. L'iPhone n'a jamais été essayé.
- Images : les 47 emplacements sont fournis en deux styles, au choix dans les réglages. Aucune image ne manque.

## Pièges connus en natif
- Une page dont le décor est à `zIndex: -1` doit avoir `zIndex: 0`. Sinon le décor passe derrière sa couleur de fond. Le web ne montre pas ce défaut.
- Mesurer l'écran avec `useScreen()`, jamais avec `useWindowDimensions()` : sur Android, celui-ci retranche les barres du système.
- Ne pas changer l'écran d'un jeu au moment où l'on revient à l'accueil : Reanimated 4.7 plante sur Android.
- Pour une entrée ou une sortie animée, utiliser `Enter` et jamais `entering` sur un `Animated.View` : quand Android supprime les animations, la vue reste invisible. Le lint le refuse.
- Une police sans espace insécable (Titan One) dessine la ponctuation qui suit dans une autre police.

## Reprendre le travail
- Le modèle à suivre pour un jeu est `src/games/imposteur/`.
- Sons déjà générés pour les 9 jeux (dossier `assets/` de chaque jeu).
- Images : `src/assets/images-par-style.ts` (une ligne par image et par style), affichées par `ArtSlot`. Contrôle : `npm run assets`.
- Parties jouées par un robot : `npx expo start --web --port 8099`, puis `node e2e/<jeu>.mjs`. Captures dans `e2e/captures/`.
