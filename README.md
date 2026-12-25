# Gather

Neuf jeux de groupe sur un seul téléphone. Gratuit, sans publicité, sans compte, hors ligne.

| Jeu | Genre | Joueurs |
|---|---|---|
| Faux Frère | Imposteur | 3 à 12 |
| Valbrume | Loup-garou, avec narrateur | 6 à 16 |
| Double Fond | Undercover | 4 à 12 |
| Terra Incognito | Espion | 4 à 10 |
| Tête d'affiche | Mot sur le front | 2 et plus |
| BZZT ! | Mots interdits | 4 et plus |
| Les Trois Coups | Mimes | 4 et plus |
| Tourne-Minuit | Action ou vérité | 2 et plus |
| L'Île Jamais | Je n'ai jamais | 3 et plus |

## Lancer l'app dans Expo Go

1. Installe **Node.js** (version 22.13, 24.3 ou plus récente) sur l'ordinateur.
2. Installe **Expo Go** sur le téléphone, depuis l'App Store ou le Play Store. Il doit prendre en charge le SDK 58.
3. Dans ce dossier, la première fois :

   ```
   npm install
   ```

4. Puis, à chaque fois :

   ```
   npx expo start
   ```

5. Le téléphone et l'ordinateur doivent être sur le même Wi-Fi. Scanne le code QR : avec l'appareil photo sur iPhone, depuis Expo Go sur Android.

Si le téléphone ne trouve pas l'ordinateur (Wi-Fi public, pare-feu), utilise `npx expo start --tunnel`.
Une fois l'app chargée, aucun jeu n'a besoin d'Internet.
La petite roue grise qui flotte à l'écran appartient à Expo Go, pas à l'app. Elle se déplace du doigt.

## Commandes

| Commande | Rôle |
|---|---|
| `npm run typecheck` | Contrôle TypeScript |
| `npm run lint` | Contrôle du style de code |
| `npm test` | Tests des règles, votes, scores, sauvegardes |
| `npm run content` | Compte les cartes et cherche les doublons |
| `npm run assets` | Contrôle les sons, les images et les emplacements |
| `npm run sounds` | Régénère tous les sons |
| `npm run doctor` | Contrôle le projet Expo |
| `npm run export` | Prépare l'app pour iOS et Android |

Parties jouées par un robot dans un navigateur : `npx expo start --web --port 8099`, puis `node e2e/imposteur.mjs` (ou un autre jeu). `ART=serigraphie` joue la même partie avec l'autre style d'images ; `node e2e/styles.mjs` contrôle les deux. Il faut Edge ou Chrome sous Windows.

## Organisation

```
src/app/          Écrans d'Expo Router (accueil, joueurs, réglages, jeu)
src/hub/          Accueil : grille, recherche, filtres, table des joueurs
src/core/         Plomberie partagée : joueurs, audio, minuterie, sauvegarde, votes, équipes
src/games/<jeu>/  Un jeu complet : règles, contenu, écrans, dessins, sons
src/assets/       Registre central des images, dans leurs deux styles
scripts/          Sons, icônes, contrôles de contenu et d'assets
e2e/              Robots qui jouent des parties entières
```

## Ajouter un jeu

1. Crée `src/games/mon-jeu/`. Le plus simple est de partir d'un jeu proche, par exemple `jamais`.

   | Fichier | Contenu |
   |---|---|
   | `index.ts` | La fiche : identifiant, nom, joueurs, durée, ambiance, couleurs, affiche |
   | `App.tsx` | Enchaîne les écrans selon la phase de la partie |
   | `logic/engine.ts` | Règles en fonctions pures : `reduce(état, action)` et `isFinished(état)` |
   | `content/` | Mots ou cartes |
   | `theme.ts`, `ui.tsx`, `art.tsx` | Couleurs, polices, composants et dessins propres au jeu |
   | `strings.ts` | Tous les textes |
   | `sounds.ts`, `assets/` | Sons : `ambience tap reveal tick good error victory` au minimum |
   | `__tests__/` | Tests des règles |

2. Ajoute-le dans `src/games/registry.ts` : l'import et **une ligne** dans `GAMES`. La grille, la recherche, les filtres, les polices et les sons suivent tout seuls.
3. Écris sa fiche dans `DESIGN.md` avant de dessiner : aucun jeu ne doit ressembler à un autre recoloré.
4. Pour qu'une image puisse remplacer un dessin, ajoute son emplacement dans `src/assets/images.ts`, une ligne par style dans `src/assets/images-par-style.ts` et sa description dans `IMAGES_A_GENERER.md`. Sans image, le jeu garde ses dessins.
5. Lance `npm run typecheck`, `npm test` et `npm run assets`.

## Remplacer une image

Les images existent en deux styles, **Pellicule** et **Sérigraphie**, que le joueur choisit dans les réglages. Remplace le fichier dans `assets/images/pellicule/` ou `assets/images/serigraphie/`, avec le même nom, puis lance `npm run assets`. Détails, dimensions et prompts : [IMAGES_A_GENERER.md](IMAGES_A_GENERER.md).

## Ajouter une langue

Les textes de chaque jeu sont dans son `strings.ts`, ceux de l'accueil dans `src/i18n/common.ts`, sous la clé `fr`. Ajoute une clé `en` avec les mêmes entrées, puis choisis la langue dans `src/i18n/index.ts`. Les cartes de `content/` sont à écrire séparément.

## Autres documents
[DESIGN.md](DESIGN.md) : direction artistique. [DECISIONS.md](DECISIONS.md) : choix faits en route. [PROGRESS.md](PROGRESS.md) : avancement. [CREDITS.md](CREDITS.md) : sources et licences.
