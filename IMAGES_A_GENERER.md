# Images de l'app

Les **47 emplacements** sont fournis, chacun en deux styles que le joueur choisit dans les réglages :

| Style | Dossier | Rendu |
|---|---|---|
| Pellicule (par défaut) | `assets/images/pellicule/` | Scènes en 3D, lumière de cinéma |
| Sérigraphie | `assets/images/serigraphie/` | Affiches imprimées, aplats et grain |

Leurs sources et licences sont dans [CREDITS.md](CREDITS.md). Les prompts ci-dessous servent à refaire une image.

## Remplacer une image

1. Remplace le fichier dans le dossier du style, avec **le même nom**. Il n'y a rien d'autre à changer.
2. Lance `npm run assets` : le script contrôle le nom, les dimensions, la transparence et le poids dans les deux styles.

Pour un nouvel emplacement : déclare-le dans `src/assets/images.ts`, ajoute **une ligne par style** dans `src/assets/images-par-style.ts` et décris-le ici.

Si une image manque ou ne se charge pas, l'illustration dessinée dans le code la remplace toute seule.

## Consignes communes

- Format **WebP**, qualité 80 à 85. Poids conseillé : 400 Ko au plus pour un fond, 250 Ko pour les autres. Le PNG fonctionne aussi : change alors l'extension dans la ligne ajoutée.
- Les dimensions donnent surtout la **proportion** à respecter, la même dans les deux styles.
- `loup.nuit` et `loup.jour` se superposent au pixel près : refais les deux ensemble. La lune et le soleil n'y sont pas, l'app les anime.
- `hero.front` est en paysage : sur l'écran-titre, tenu en hauteur, seul le centre est visible.
- « Transparence : oui » demande un vrai fond transparent, pas un damier dessiné.
- Aucun texte dans les images : les noms des jeux sont écrits par l'app.
- Les fonds `hero.*` n'ont **aucun personnage** : la mascotte est une image séparée, animée par-dessus.
- Pour un même jeu, garde le même outil et donne la première image réussie comme référence de style aux suivantes.

## Accueil (Gather)

Style du jeu, déjà repris dans chaque prompt : Illustration éditoriale chaleureuse, aplats nets et texture gouache légère, lumière douce de fin de journée ; crème #FBF1DE, vert bouteille #0E4B43, tomate #F2542D, moutarde #F5B82E, ciel #8CC7D6.

### `hub.table`

- Fichier : `hub-table.webp`
- Emplacement : Table de l'accueil, sous les avatars du groupe
- Dimensions : 1200 × 1200 px
- Transparence : oui

> Table ronde de pique-nique vue exactement du dessus, nappe à carreaux vichy tomate et crème au bord cousu. Au centre, un téléphone posé, écran allumé avec quatre pastilles de couleur. Autour, quelques petites assiettes et bols : citron, raisins, biscuits. Rien ne dépasse du cercle de la nappe, le bord reste dégagé. Sujet unique, entier, centré, avec une petite marge de 4 % ; fond totalement transparent, aucune ombre portée au sol, aucun texte. Style : Illustration éditoriale chaleureuse, aplats nets et texture gouache légère, lumière douce de fin de journée ; crème #FBF1DE, vert bouteille #0E4B43, tomate #F2542D, moutarde #F5B82E, ciel #8CC7D6.

## Faux Frère (imposteur)

Style du jeu, déjà repris dans chaque prompt : Illustration de film noir au néon, contrastes durs, grain fin, traits anguleux ; noir #0B0406, sang #5C0613, rouge néon #FF2440, blanc froid #F6ECEA.

### `card.imposteur`

- Fichier : `card-imposteur.webp`
- Emplacement : Carte du jeu dans la grille, puis plein écran à l'ouverture
- Dimensions : 1020 × 1448 px
- Transparence : non

> Silhouette élégante en imperméable et chapeau, sourire en coin, qui tient un masque souriant devant la moitié de son visage. Derrière, deux silhouettes identiques dans l'ombre et un tube néon rouge qui grésille. Affiche verticale. Sujet fort dans les deux tiers du haut ; le tiers du bas est sombre et calme, car le nom du jeu y est écrit. Aucun texte, aucun logo dans l'image. Style : Illustration de film noir au néon, contrastes durs, grain fin, traits anguleux ; noir #0B0406, sang #5C0613, rouge néon #FF2440, blanc froid #F6ECEA.

### `hero.imposteur`

- Fichier : `hero-imposteur.webp`
- Emplacement : Fond de l'écran-titre
- Dimensions : 1290 × 2796 px
- Transparence : non

> Salle d'identification de police, la nuit : mur gradué de lignes horizontales, tube néon rouge au plafond, sol sombre brillant aux reflets rouges, légère fumée. Décor vertical seul : aucun personnage, aucun animal, aucun texte, aucun logo. Le tiers du haut (logo) et le quart du bas (boutons) restent calmes et peu contrastés ; le centre laisse la place à un élément animé ajouté par l'app. Style : Illustration de film noir au néon, contrastes durs, grain fin, traits anguleux ; noir #0B0406, sang #5C0613, rouge néon #FF2440, blanc froid #F6ECEA.

### `imposteur.masque`

- Fichier : `imposteur-masque.webp`
- Emplacement : Mascotte de l'écran-titre, animée par-dessus le fond
- Dimensions : 1200 × 1380 px
- Transparence : oui

> Le Faux Frère, de face, en buste : chapeau à large bord, imperméable au col relevé, visage dans l'ombre, sourire néon, une main tient un masque blanc souriant. Contour rouge néon. Sujet unique, entier, centré, avec une petite marge de 4 % ; fond totalement transparent, aucune ombre portée au sol, aucun texte. Style : Illustration de film noir au néon, contrastes durs, grain fin, traits anguleux ; noir #0B0406, sang #5C0613, rouge néon #FF2440, blanc froid #F6ECEA.

### `imposteur.corps`

- Fichier : `imposteur-corps.webp`
- Emplacement : Corps des suspects, sous l'avatar de chaque joueur
- Dimensions : 1000 × 1160 px
- Transparence : oui

> Buste sans tête, de face, bras le long du corps : veste de costume bordeaux très sombre, chemise claire, cravate rouge néon. Le col se trouve au milieu du bord supérieur, à 25 % de la hauteur, car la tête est ajoutée par l'app. Le bas du buste touche le bord inférieur. Aucune tête, aucun visage, aucun texte ; fond totalement transparent. Style : Illustration de film noir au néon, contrastes durs, grain fin, traits anguleux ; noir #0B0406, sang #5C0613, rouge néon #FF2440, blanc froid #F6ECEA.

## Valbrume (loup-garou)

Style du jeu, déjà repris dans chaque prompt : Conte gothique peint à la gouache, silhouettes découpées, papier ancien ; nuit #0A0F24 et #1A2450, lune #F6E8BF, brume #93A7CC, braise #E8893D.

### `card.loup-garou`

- Fichier : `card-loup-garou.webp`
- Emplacement : Carte du jeu dans la grille, puis plein écran à l'ouverture
- Dimensions : 1020 × 1448 px
- Transparence : non

> Loup hurlant en silhouette sur un rocher devant une lune énorme, forêt de sapins et village aux fenêtres allumées dans la brume. Affiche verticale. Sujet fort dans les deux tiers du haut ; le tiers du bas est sombre et calme, car le nom du jeu y est écrit. Aucun texte, aucun logo dans l'image. Style : Conte gothique peint à la gouache, silhouettes découpées, papier ancien ; nuit #0A0F24 et #1A2450, lune #F6E8BF, brume #93A7CC, braise #E8893D.

### `hero.loup-garou`

- Fichier : `hero-loup-garou.webp`
- Emplacement : Fond de l'écran-titre
- Dimensions : 1290 × 2796 px
- Transparence : non

> Vallée la nuit : grande lune dans le tiers du haut, collines en plans successifs, village aux fenêtres orangées, forêt de sapins et brume au premier plan. Le quart gauche du bas reste dégagé, car un loup animé y est posé. Décor vertical seul : aucun personnage, aucun animal, aucun texte, aucun logo. Le tiers du haut (logo) et le quart du bas (boutons) restent calmes et peu contrastés ; le centre laisse la place à un élément animé ajouté par l'app. Style : Conte gothique peint à la gouache, silhouettes découpées, papier ancien ; nuit #0A0F24 et #1A2450, lune #F6E8BF, brume #93A7CC, braise #E8893D.

### `loup.nuit`

- Fichier : `loup-nuit.webp`
- Emplacement : Décor de toutes les scènes de nuit
- Dimensions : 1290 × 2796 px
- Transparence : non

> La vallée de Valbrume la nuit, vue large : ciel bleu nuit étoilé SANS lune (l'app dessine la lune et ses phases), village endormi au milieu, clocher, forêt dense et brume. Mêmes lieux et même cadrage que « loup.jour ». Marge de 6 % sans détail important sur les côtés : l'image glisse légèrement. Aucun personnage, aucun texte. Style : Conte gothique peint à la gouache, silhouettes découpées, papier ancien ; nuit #0A0F24 et #1A2450, lune #F6E8BF, brume #93A7CC, braise #E8893D.

### `loup.jour`

- Fichier : `loup-jour.webp`
- Emplacement : Décor de l'aube, du débat et du vote
- Dimensions : 1290 × 2796 px
- Transparence : non

> La vallée de Valbrume à l'aube : ciel pêche #F5B994 et bleu pâle SANS soleil (l'app dessine le soleil et sa course), même village, même clocher et même forêt que « loup.nuit », brume dorée qui se lève. Tons moyens et chauds, jamais très clairs : du texte crème est posé dessus. Marge de 6 % sans détail important sur les côtés. Aucun personnage, aucun texte. Style : Conte gothique peint à la gouache, silhouettes découpées, papier ancien ; nuit #0A0F24 et #1A2450, lune #F6E8BF, brume #93A7CC, braise #E8893D.

### `loup.role.loup`

- Fichier : `loup-role-loup.webp`
- Emplacement : Carte secrète du rôle « Loup-garou »
- Dimensions : 800 × 1160 px
- Transparence : non

> Loup-garou debout en manteau de villageois déchiré, yeux jaunes, crocs à peine visibles, lune rouge derrière lui. Inquiétant mais pas sanglant. Portrait de carte de tarot, personnage de face à mi-corps, bien centré. Le haut finit en arc brisé (coins cachés) et les 6 % du bas sont couverts par le nom : rien d'important à ces endroits. Pas de cadre, pas de bordure, aucun texte. Style : Conte gothique peint à la gouache, silhouettes découpées, papier ancien ; nuit #0A0F24 et #1A2450, lune #F6E8BF, brume #93A7CC, braise #E8893D.

### `loup.role.villageois`

- Fichier : `loup-role-villageois.webp`
- Emplacement : Carte secrète du rôle « Villageois »
- Dimensions : 800 × 1160 px
- Transparence : non

> Personne du village au chapeau de paille, lanterne à la main, fourche sur l'épaule, regard méfiant, maisons derrière. Portrait de carte de tarot, personnage de face à mi-corps, bien centré. Le haut finit en arc brisé (coins cachés) et les 6 % du bas sont couverts par le nom : rien d'important à ces endroits. Pas de cadre, pas de bordure, aucun texte. Style : Conte gothique peint à la gouache, silhouettes découpées, papier ancien ; nuit #0A0F24 et #1A2450, lune #F6E8BF, brume #93A7CC, braise #E8893D.

### `loup.role.voyante`

- Fichier : `loup-role-voyante.webp`
- Emplacement : Carte secrète du rôle « Voyante »
- Dimensions : 800 × 1160 px
- Transparence : non

> Voyante voilée de violet nuit, bijoux dorés, mains autour d'une boule de cristal où brille un œil. Portrait de carte de tarot, personnage de face à mi-corps, bien centré. Le haut finit en arc brisé (coins cachés) et les 6 % du bas sont couverts par le nom : rien d'important à ces endroits. Pas de cadre, pas de bordure, aucun texte. Style : Conte gothique peint à la gouache, silhouettes découpées, papier ancien ; nuit #0A0F24 et #1A2450, lune #F6E8BF, brume #93A7CC, braise #E8893D.

### `loup.role.sorciere`

- Fichier : `loup-role-sorciere.webp`
- Emplacement : Carte secrète du rôle « Sorcière »
- Dimensions : 800 × 1160 px
- Transparence : non

> Sorcière au grand chapeau tenant deux fioles, une verte lumineuse et une rouge sombre, chaudron et herbes séchées. Portrait de carte de tarot, personnage de face à mi-corps, bien centré. Le haut finit en arc brisé (coins cachés) et les 6 % du bas sont couverts par le nom : rien d'important à ces endroits. Pas de cadre, pas de bordure, aucun texte. Style : Conte gothique peint à la gouache, silhouettes découpées, papier ancien ; nuit #0A0F24 et #1A2450, lune #F6E8BF, brume #93A7CC, braise #E8893D.

### `loup.role.chasseur`

- Fichier : `loup-role-chasseur.webp`
- Emplacement : Carte secrète du rôle « Chasseur »
- Dimensions : 800 × 1160 px
- Transparence : non

> Chasseur barbu en manteau de cuir, arbalète sur l'épaule, plume au chapeau, sapins derrière lui. Portrait de carte de tarot, personnage de face à mi-corps, bien centré. Le haut finit en arc brisé (coins cachés) et les 6 % du bas sont couverts par le nom : rien d'important à ces endroits. Pas de cadre, pas de bordure, aucun texte. Style : Conte gothique peint à la gouache, silhouettes découpées, papier ancien ; nuit #0A0F24 et #1A2450, lune #F6E8BF, brume #93A7CC, braise #E8893D.

### `loup.role.cupidon`

- Fichier : `loup-role-cupidon.webp`
- Emplacement : Carte secrète du rôle « Cupidon »
- Dimensions : 800 × 1160 px
- Transparence : non

> Jeune adulte aux petites ailes blanches, vêtu d'une tunique, arc doré et flèche à pointe de cœur, pétales de rose dans la nuit. Portrait de carte de tarot, personnage de face à mi-corps, bien centré. Le haut finit en arc brisé (coins cachés) et les 6 % du bas sont couverts par le nom : rien d'important à ces endroits. Pas de cadre, pas de bordure, aucun texte. Style : Conte gothique peint à la gouache, silhouettes découpées, papier ancien ; nuit #0A0F24 et #1A2450, lune #F6E8BF, brume #93A7CC, braise #E8893D.

### `loup.role.petite-fille`

- Fichier : `loup-role-petite-fille.webp`
- Emplacement : Carte secrète du rôle « Petite Fille »
- Dimensions : 800 × 1160 px
- Transparence : non

> Enfant en longue chemise de nuit et cape, qui regarde entre ses doigts depuis le coin d'une porte entrouverte, bougie à la main, air malicieux. Portrait de carte de tarot, personnage de face à mi-corps, bien centré. Le haut finit en arc brisé (coins cachés) et les 6 % du bas sont couverts par le nom : rien d'important à ces endroits. Pas de cadre, pas de bordure, aucun texte. Style : Conte gothique peint à la gouache, silhouettes découpées, papier ancien ; nuit #0A0F24 et #1A2450, lune #F6E8BF, brume #93A7CC, braise #E8893D.

### `loup.role.garde`

- Fichier : `loup-role-garde.webp`
- Emplacement : Carte secrète du rôle « Garde »
- Dimensions : 800 × 1160 px
- Transparence : non

> Garde en armure simple et cape bleue, grand bouclier orné d'une lune, posté devant une porte de bois. Portrait de carte de tarot, personnage de face à mi-corps, bien centré. Le haut finit en arc brisé (coins cachés) et les 6 % du bas sont couverts par le nom : rien d'important à ces endroits. Pas de cadre, pas de bordure, aucun texte. Style : Conte gothique peint à la gouache, silhouettes découpées, papier ancien ; nuit #0A0F24 et #1A2450, lune #F6E8BF, brume #93A7CC, braise #E8893D.

## Double Fond (undercover)

Style du jeu, déjà repris dans chaque prompt : Illustration rétro de roman d'espionnage de 1962, sérigraphie à encres décalées, papier vieilli ; kraft #D8B878, papier #F3E7CB, vert sous-main #2F4A3C, encre #2A251E, rouge tampon #B3281E, laiton #B78A3A.

### `card.undercover`

- Fichier : `card-undercover.webp`
- Emplacement : Carte du jeu dans la grille, puis plein écran à l'ouverture
- Dimensions : 1020 × 1448 px
- Transparence : non

> Mallette de cuir entrouverte d'où sort une lumière verte, dossier kraft, photo polaroïd d'une silhouette anonyme retenue par un trombone, lampe de bureau verte. Affiche verticale. Sujet fort dans les deux tiers du haut ; le tiers du bas est sombre et calme, car le nom du jeu y est écrit. Aucun texte, aucun logo dans l'image. Style : Illustration rétro de roman d'espionnage de 1962, sérigraphie à encres décalées, papier vieilli ; kraft #D8B878, papier #F3E7CB, vert sous-main #2F4A3C, encre #2A251E, rouge tampon #B3281E, laiton #B78A3A.

### `hero.undercover`

- Fichier : `hero-undercover.webp`
- Emplacement : Fond de l'écran-titre
- Dimensions : 1290 × 2796 px
- Transparence : non

> Bureau de service secret vu du dessus : sous-main vert à coins de cuir, lumière chaude d'une lampe venant d'un coin, trombones, bord de tasse à café et crayon près des bords. Décor vertical seul : aucun personnage, aucun animal, aucun texte, aucun logo. Le tiers du haut (logo) et le quart du bas (boutons) restent calmes et peu contrastés ; le centre laisse la place à un élément animé ajouté par l'app. Style : Illustration rétro de roman d'espionnage de 1962, sérigraphie à encres décalées, papier vieilli ; kraft #D8B878, papier #F3E7CB, vert sous-main #2F4A3C, encre #2A251E, rouge tampon #B3281E, laiton #B78A3A.

### `undercover.mallette`

- Fichier : `undercover-mallette.webp`
- Emplacement : Élément signature de l'écran-titre
- Dimensions : 1200 × 1000 px
- Transparence : oui

> Mallette d'espion en cuir brun, fermée, vue de face : poignée, deux serrures à combinaison en laiton, coins métalliques, coutures visibles. Sujet unique, entier, centré, avec une petite marge de 4 % ; fond totalement transparent, aucune ombre portée au sol, aucun texte. Style : Illustration rétro de roman d'espionnage de 1962, sérigraphie à encres décalées, papier vieilli ; kraft #D8B878, papier #F3E7CB, vert sous-main #2F4A3C, encre #2A251E, rouge tampon #B3281E, laiton #B78A3A.

## Terra Incognito (espion)

Style du jeu, déjà repris dans chaque prompt : Affiche de voyage des années 1930, grands aplats, ombres simples, léger grain d'impression ; mer #BFE0DC, marine #12314F, sable #F4DFB4, corail #E8603C, forêt #3F8F7B, or #D7A33E.

### `card.espion`

- Fichier : `card-espion.webp`
- Emplacement : Carte du jeu dans la grille, puis plein écran à l'ouverture
- Dimensions : 1020 × 1448 px
- Transparence : non

> Globe terrestre stylisé avec un itinéraire en pointillés, un petit avion, un passeport marine et une loupe ; une silhouette au chapeau se reflète dans la loupe. Affiche verticale. Sujet fort dans les deux tiers du haut ; le tiers du bas est sombre et calme, car le nom du jeu y est écrit. Aucun texte, aucun logo dans l'image. Style : Affiche de voyage des années 1930, grands aplats, ombres simples, léger grain d'impression ; mer #BFE0DC, marine #12314F, sable #F4DFB4, corail #E8603C, forêt #3F8F7B, or #D7A33E.

### `hero.espion`

- Fichier : `hero-espion.webp`
- Emplacement : Fond de l'écran-titre
- Dimensions : 1290 × 2796 px
- Transparence : non

> Carte marine ancienne : côtes et îles imaginaires, méridiens, rose des vents discrète, vagues stylisées, itinéraires en pointillés. Tons clairs, aucun nom de lieu. Décor vertical seul : aucun personnage, aucun animal, aucun texte, aucun logo. Le tiers du haut (logo) et le quart du bas (boutons) restent calmes et peu contrastés ; le centre laisse la place à un élément animé ajouté par l'app. Style : Affiche de voyage des années 1930, grands aplats, ombres simples, léger grain d'impression ; mer #BFE0DC, marine #12314F, sable #F4DFB4, corail #E8603C, forêt #3F8F7B, or #D7A33E.

### `espion.lieu.mer`

- Fichier : `espion-lieu-mer.webp`
- Emplacement : Décor des lieux de la famille « Mer »
- Dimensions : 1200 × 900 px
- Transparence : non

> Grand paquebot blanc et rouge qui longe une plage au soleil couchant, mouettes. Paysage horizontal ; le sujet principal tient dans le carré central, car l'image est aussi recadrée en vignette. Aucun texte, aucune enseigne lisible, aucun personnage reconnaissable. Style : Affiche de voyage des années 1930, grands aplats, ombres simples, léger grain d'impression ; mer #BFE0DC, marine #12314F, sable #F4DFB4, corail #E8603C, forêt #3F8F7B, or #D7A33E.

### `espion.lieu.ville`

- Fichier : `espion-lieu-ville.webp`
- Emplacement : Décor des lieux de la famille « Ville »
- Dimensions : 1200 × 900 px
- Transparence : non

> Avenue de grande ville au crépuscule, immeubles étagés, fenêtres allumées, marquise de restaurant sans texte. Paysage horizontal ; le sujet principal tient dans le carré central, car l'image est aussi recadrée en vignette. Aucun texte, aucune enseigne lisible, aucun personnage reconnaissable. Style : Affiche de voyage des années 1930, grands aplats, ombres simples, léger grain d'impression ; mer #BFE0DC, marine #12314F, sable #F4DFB4, corail #E8603C, forêt #3F8F7B, or #D7A33E.

### `espion.lieu.montagne`

- Fichier : `espion-lieu-montagne.webp`
- Emplacement : Décor des lieux de la famille « Montagne »
- Dimensions : 1200 × 900 px
- Transparence : non

> Télécabine rouge au-dessus d'une vallée enneigée, chalet et sapins, sommet blanc. Paysage horizontal ; le sujet principal tient dans le carré central, car l'image est aussi recadrée en vignette. Aucun texte, aucune enseigne lisible, aucun personnage reconnaissable. Style : Affiche de voyage des années 1930, grands aplats, ombres simples, léger grain d'impression ; mer #BFE0DC, marine #12314F, sable #F4DFB4, corail #E8603C, forêt #3F8F7B, or #D7A33E.

### `espion.lieu.transport`

- Fichier : `espion-lieu-transport.webp`
- Emplacement : Décor des lieux de la famille « Transport »
- Dimensions : 1200 × 900 px
- Transparence : non

> Train rapide qui file dans un paysage doré, avion haut dans le ciel, rails en perspective. Paysage horizontal ; le sujet principal tient dans le carré central, car l'image est aussi recadrée en vignette. Aucun texte, aucune enseigne lisible, aucun personnage reconnaissable. Style : Affiche de voyage des années 1930, grands aplats, ombres simples, léger grain d'impression ; mer #BFE0DC, marine #12314F, sable #F4DFB4, corail #E8603C, forêt #3F8F7B, or #D7A33E.

### `espion.lieu.culture`

- Fichier : `espion-lieu-culture.webp`
- Emplacement : Décor des lieux de la famille « Culture »
- Dimensions : 1200 × 900 px
- Transparence : non

> Façade de théâtre et de musée à colonnes, grands rideaux rouges, faisceaux de projecteurs. Paysage horizontal ; le sujet principal tient dans le carré central, car l'image est aussi recadrée en vignette. Aucun texte, aucune enseigne lisible, aucun personnage reconnaissable. Style : Affiche de voyage des années 1930, grands aplats, ombres simples, léger grain d'impression ; mer #BFE0DC, marine #12314F, sable #F4DFB4, corail #E8603C, forêt #3F8F7B, or #D7A33E.

### `espion.lieu.fete`

- Fichier : `espion-lieu-fete.webp`
- Emplacement : Décor des lieux de la famille « Fête »
- Dimensions : 1200 × 900 px
- Transparence : non

> Fête foraine le soir : grande roue, chapiteau rayé, guirlandes et feux d'artifice. Paysage horizontal ; le sujet principal tient dans le carré central, car l'image est aussi recadrée en vignette. Aucun texte, aucune enseigne lisible, aucun personnage reconnaissable. Style : Affiche de voyage des années 1930, grands aplats, ombres simples, léger grain d'impression ; mer #BFE0DC, marine #12314F, sable #F4DFB4, corail #E8603C, forêt #3F8F7B, or #D7A33E.

### `espion.lieu.nature`

- Fichier : `espion-lieu-nature.webp`
- Emplacement : Décor des lieux de la famille « Nature »
- Dimensions : 1200 × 900 px
- Transparence : non

> Jungle et cascade, tente de campement près d'une rivière, grands arbres. Paysage horizontal ; le sujet principal tient dans le carré central, car l'image est aussi recadrée en vignette. Aucun texte, aucune enseigne lisible, aucun personnage reconnaissable. Style : Affiche de voyage des années 1930, grands aplats, ombres simples, léger grain d'impression ; mer #BFE0DC, marine #12314F, sable #F4DFB4, corail #E8603C, forêt #3F8F7B, or #D7A33E.

### `espion.lieu.travail`

- Fichier : `espion-lieu-travail.webp`
- Emplacement : Décor des lieux de la famille « Travail »
- Dimensions : 1200 × 900 px
- Transparence : non

> Chantier et bâtiment de bureaux au matin, grue corail, grandes vitres, ciel clair. Paysage horizontal ; le sujet principal tient dans le carré central, car l'image est aussi recadrée en vignette. Aucun texte, aucune enseigne lisible, aucun personnage reconnaissable. Style : Affiche de voyage des années 1930, grands aplats, ombres simples, léger grain d'impression ; mer #BFE0DC, marine #12314F, sable #F4DFB4, corail #E8603C, forêt #3F8F7B, or #D7A33E.

### `espion.lieu.histoire`

- Fichier : `espion-lieu-histoire.webp`
- Emplacement : Décor des lieux de la famille « Histoire »
- Dimensions : 1200 × 900 px
- Transparence : non

> Château fort sur une colline, pyramides au loin, drapeaux unis, ciel doré. Paysage horizontal ; le sujet principal tient dans le carré central, car l'image est aussi recadrée en vignette. Aucun texte, aucune enseigne lisible, aucun personnage reconnaissable. Style : Affiche de voyage des années 1930, grands aplats, ombres simples, léger grain d'impression ; mer #BFE0DC, marine #12314F, sable #F4DFB4, corail #E8603C, forêt #3F8F7B, or #D7A33E.

### `espion.lieu.ailleurs`

- Fichier : `espion-lieu-ailleurs.webp`
- Emplacement : Décor des lieux de la famille « Ailleurs »
- Dimensions : 1200 × 900 px
- Transparence : non

> Station spatiale au-dessus d'une planète, base sur une lune, étoiles, tons marine et corail. Paysage horizontal ; le sujet principal tient dans le carré central, car l'image est aussi recadrée en vignette. Aucun texte, aucune enseigne lisible, aucun personnage reconnaissable. Style : Affiche de voyage des années 1930, grands aplats, ombres simples, léger grain d'impression ; mer #BFE0DC, marine #12314F, sable #F4DFB4, corail #E8603C, forêt #3F8F7B, or #D7A33E.

## Tête d'affiche (mot sur le front)

Style du jeu, déjà repris dans chaque prompt : Plateau de jeu télé explosif, rendu vectoriel brillant, couleurs saturées, reflets ; bleu studio #1226AA, cyan #21D4FD, magenta #FF2E93, citron #D9FF3F, ampoules #FFE9A8.

### `card.front`

- Fichier : `card-front.webp`
- Emplacement : Carte du jeu dans la grille, puis plein écran à l'ouverture
- Dimensions : 1020 × 1448 px
- Transparence : non

> Micro géant à lunettes de soleil qui saute au milieu d'un plateau télé, cadre d'ampoules allumées, rayons cyan et magenta, confettis. Affiche verticale. Sujet fort dans les deux tiers du haut ; le tiers du bas est sombre et calme, car le nom du jeu y est écrit. Aucun texte, aucun logo dans l'image. Style : Plateau de jeu télé explosif, rendu vectoriel brillant, couleurs saturées, reflets ; bleu studio #1226AA, cyan #21D4FD, magenta #FF2E93, citron #D9FF3F, ampoules #FFE9A8.

### `hero.front`

- Fichier : `hero-front.webp`
- Emplacement : Fond de l'écran-titre
- Dimensions : 2796 × 1290 px
- Transparence : non

> Plateau de jeu télé vide : estrade ronde en perspective au milieu, rideau d'ampoules, rayons de projecteurs cyan et magenta, sol brillant. Décor vertical seul : aucun personnage, aucun animal, aucun texte, aucun logo. Le tiers du haut (logo) et le quart du bas (boutons) restent calmes et peu contrastés ; le centre laisse la place à un élément animé ajouté par l'app. Style : Plateau de jeu télé explosif, rendu vectoriel brillant, couleurs saturées, reflets ; bleu studio #1226AA, cyan #21D4FD, magenta #FF2E93, citron #D9FF3F, ampoules #FFE9A8.

### `front.mascotte`

- Fichier : `front-mascotte.webp`
- Emplacement : Mascotte Micro Max, animée
- Dimensions : 1000 × 1200 px
- Transparence : oui

> Micro Max : micro rétro chromé vivant, grille ronde en guise de tête, grandes lunettes de soleil magenta, sourire éclatant, petits bras gantés levés, petites jambes et baskets citron. Sujet unique, entier, centré, avec une petite marge de 4 % ; fond totalement transparent, aucune ombre portée au sol, aucun texte. Style : Plateau de jeu télé explosif, rendu vectoriel brillant, couleurs saturées, reflets ; bleu studio #1226AA, cyan #21D4FD, magenta #FF2E93, citron #D9FF3F, ampoules #FFE9A8.

## BZZT ! (mots interdits)

Style du jeu, déjà repris dans chaque prompt : Bande dessinée pop art des années 1960, contours noirs épais, trames de points, quatre couleurs d'imprimerie ; papier #FFFDF2, encre #111111, jaune #FFE100, cyan #00AEEF, magenta #EC008C, rouge #ED1C24.

### `card.interdits`

- Fichier : `card-interdits.webp`
- Emplacement : Carte du jeu dans la grille, puis plein écran à l'ouverture
- Dimensions : 1020 × 1448 px
- Transparence : non

> Main de bande dessinée qui écrase un énorme buzzer rouge au visage surpris, éclat jaune en étoile et trames de points cyan. Aucune onomatopée écrite. Affiche verticale. Sujet fort dans les deux tiers du haut ; le tiers du bas est sombre et calme, car le nom du jeu y est écrit. Aucun texte, aucun logo dans l'image. Style : Bande dessinée pop art des années 1960, contours noirs épais, trames de points, quatre couleurs d'imprimerie ; papier #FFFDF2, encre #111111, jaune #FFE100, cyan #00AEEF, magenta #EC008C, rouge #ED1C24.

### `hero.interdits`

- Fichier : `hero-interdits.webp`
- Emplacement : Fond de l'écran-titre
- Dimensions : 1290 × 2796 px
- Transparence : non

> Page de bande dessinée abstraite : grandes trames de points cyan, rayons jaunes partant du centre, bords de cases noirs et inclinés. Décor vertical seul : aucun personnage, aucun animal, aucun texte, aucun logo. Le tiers du haut (logo) et le quart du bas (boutons) restent calmes et peu contrastés ; le centre laisse la place à un élément animé ajouté par l'app. Style : Bande dessinée pop art des années 1960, contours noirs épais, trames de points, quatre couleurs d'imprimerie ; papier #FFFDF2, encre #111111, jaune #FFE100, cyan #00AEEF, magenta #EC008C, rouge #ED1C24.

### `interdits.heros`

- Fichier : `interdits-heros.webp`
- Emplacement : Buzzer héros, s'écrase quand on appuie
- Dimensions : 1200 × 1100 px
- Transparence : oui

> Énorme buzzer rouge vu de face, un peu de dessus : dôme brillant avec grands yeux ronds et bouche ouverte malicieuse, socle noir et jaune, contour noir épais. Le socle touche presque le bord du bas. Sujet unique, entier, centré, avec une petite marge de 4 % ; fond totalement transparent, aucune ombre portée au sol, aucun texte. Style : Bande dessinée pop art des années 1960, contours noirs épais, trames de points, quatre couleurs d'imprimerie ; papier #FFFDF2, encre #111111, jaune #FFE100, cyan #00AEEF, magenta #EC008C, rouge #ED1C24.

## Les Trois Coups (mimes)

Style du jeu, déjà repris dans chaque prompt : Affiche de théâtre à l'italienne des années 1920, gouache et dorures, lumière de projecteur ; velours #A3142B, or #E0A93B, crème #FFF3DC, planches #8A5A33, bleu nuit #1C2A4A.

### `card.mimes`

- Fichier : `card-mimes.webp`
- Emplacement : Carte du jeu dans la grille, puis plein écran à l'ouverture
- Dimensions : 1020 × 1448 px
- Transparence : non

> Mime en marinière, visage blanc, pris dans une boîte invisible sous un projecteur, rideaux de velours rouge ouverts autour. Affiche verticale. Sujet fort dans les deux tiers du haut ; le tiers du bas est sombre et calme, car le nom du jeu y est écrit. Aucun texte, aucun logo dans l'image. Style : Affiche de théâtre à l'italienne des années 1920, gouache et dorures, lumière de projecteur ; velours #A3142B, or #E0A93B, crème #FFF3DC, planches #8A5A33, bleu nuit #1C2A4A.

### `hero.mimes`

- Fichier : `hero-mimes.webp`
- Emplacement : Fond de l'écran-titre
- Dimensions : 1290 × 2796 px
- Transparence : non

> Scène de théâtre vide : rideaux de velours rouge à franges dorées sur les côtés et en haut, plancher de bois, rond de lumière au milieu, toile de fond bleu nuit. Décor vertical seul : aucun personnage, aucun animal, aucun texte, aucun logo. Le tiers du haut (logo) et le quart du bas (boutons) restent calmes et peu contrastés ; le centre laisse la place à un élément animé ajouté par l'app. Style : Affiche de théâtre à l'italienne des années 1920, gouache et dorures, lumière de projecteur ; velours #A3142B, or #E0A93B, crème #FFF3DC, planches #8A5A33, bleu nuit #1C2A4A.

### `mimes.pierrot`

- Fichier : `mimes-pierrot.webp`
- Emplacement : Mascotte Pierrot, animée
- Dimensions : 1000 × 1400 px
- Transparence : oui

> Pierrot, mime en pied : visage blanc, larme dessinée, béret noir, marinière rayée, bretelles, gants blancs, mains à plat contre une vitre invisible. Sujet unique, entier, centré, avec une petite marge de 4 % ; fond totalement transparent, aucune ombre portée au sol, aucun texte. Style : Affiche de théâtre à l'italienne des années 1920, gouache et dorures, lumière de projecteur ; velours #A3142B, or #E0A93B, crème #FFF3DC, planches #8A5A33, bleu nuit #1C2A4A.

## Tourne-Minuit (action ou vérité)

Style du jeu, déjà repris dans chaque prompt : Affiche de fête d'été, dégradés chauds, formes rondes, grain léger ; couchant #FF7A2F, #FF3D5E et #FFC445, nuit chaude #3A0D22, crème #FFEBD2.

### `card.action-verite`

- Fichier : `card-action-verite.webp`
- Emplacement : Carte du jeu dans la grille, puis plein écran à l'ouverture
- Dimensions : 1020 × 1448 px
- Transparence : non

> Bouteille de limonade couchée qui tourne au milieu d'une petite table ronde sur un toit, traînées de lumière circulaires, guirlandes d'ampoules, ville au couchant. Affiche verticale. Sujet fort dans les deux tiers du haut ; le tiers du bas est sombre et calme, car le nom du jeu y est écrit. Aucun texte, aucun logo dans l'image. Style : Affiche de fête d'été, dégradés chauds, formes rondes, grain léger ; couchant #FF7A2F, #FF3D5E et #FFC445, nuit chaude #3A0D22, crème #FFEBD2.

### `hero.action-verite`

- Fichier : `hero-action-verite.webp`
- Emplacement : Fond de l'écran-titre
- Dimensions : 1290 × 2796 px
- Transparence : non

> Toit d'immeuble au coucher du soleil : ciel rose et orange, silhouettes de la ville, plancher de bois. Aucune guirlande au milieu, aucune table, aucune bouteille. Décor vertical seul : aucun personnage, aucun animal, aucun texte, aucun logo. Le tiers du haut (logo) et le quart du bas (boutons) restent calmes et peu contrastés ; le centre laisse la place à un élément animé ajouté par l'app. Style : Affiche de fête d'été, dégradés chauds, formes rondes, grain léger ; couchant #FF7A2F, #FF3D5E et #FFC445, nuit chaude #3A0D22, crème #FFEBD2.

### `action-verite.bouteille`

- Fichier : `action-verite-bouteille.webp`
- Emplacement : Bouteille qui tourne au centre du cercle
- Dimensions : 1200 × 1200 px
- Transparence : oui

> Bouteille en verre bordeaux vue exactement du dessus, posée à plat, verticale dans l'image : goulot et capsule dorée vers le HAUT, étiquette crème avec un croissant de lune, reflet sur un côté. Parfaitement droite et centrée, car elle tourne autour du centre de l'image. Le goulot touche presque le bord du haut, le fond de la bouteille le bord du bas. Aucun texte, aucune ombre, fond totalement transparent. Style : Affiche de fête d'été, dégradés chauds, formes rondes, grain léger ; couchant #FF7A2F, #FF3D5E et #FFC445, nuit chaude #3A0D22, crème #FFEBD2.

## L'Île Jamais (je n'ai jamais)

Style du jeu, déjà repris dans chaque prompt : Illustration tropicale en papier découpé, formes organiques sans angle droit, couleurs franches ; lagon #14B8A6, jungle #0B6B4F, hibiscus #FF4F79, mangue #FFB238, sable #FFF1D0.

### `card.jamais`

- Fichier : `card-jamais.webp`
- Emplacement : Carte du jeu dans la grille, puis plein écran à l'ouverture
- Dimensions : 1020 × 1448 px
- Transparence : non

> Toucan malicieux au bec mangue sur une branche, une aile devant le bec comme pour garder un secret, grandes feuilles, lagon et noix de coco. Affiche verticale. Sujet fort dans les deux tiers du haut ; le tiers du bas est sombre et calme, car le nom du jeu y est écrit. Aucun texte, aucun logo dans l'image. Style : Illustration tropicale en papier découpé, formes organiques sans angle droit, couleurs franches ; lagon #14B8A6, jungle #0B6B4F, hibiscus #FF4F79, mangue #FFB238, sable #FFF1D0.

### `hero.jamais`

- Fichier : `hero-jamais.webp`
- Emplacement : Fond de l'écran-titre
- Dimensions : 1290 × 2796 px
- Transparence : non

> Plage tropicale : ciel turquoise clair, soleil mangue, petites collines, lagon à vagues douces, sable clair en bas, grandes feuilles vert jungle dans les coins. Décor vertical seul : aucun personnage, aucun animal, aucun texte, aucun logo. Le tiers du haut (logo) et le quart du bas (boutons) restent calmes et peu contrastés ; le centre laisse la place à un élément animé ajouté par l'app. Style : Illustration tropicale en papier découpé, formes organiques sans angle droit, couleurs franches ; lagon #14B8A6, jungle #0B6B4F, hibiscus #FF4F79, mangue #FFB238, sable #FFF1D0.

### `jamais.toucan`

- Fichier : `jamais-toucan.webp`
- Emplacement : Mascotte Coco, animée sur plusieurs écrans
- Dimensions : 1000 × 1100 px
- Transparence : oui

> Coco le toucan, de profil tourné vers la DROITE, perché sur une courte branche en bas de l'image : plumage bleu-vert très sombre, poitrail sable, grand bec mangue et hibiscus, huppe rose, œil cerclé de bleu, air complice. Sujet unique, entier, centré, avec une petite marge de 4 % ; fond totalement transparent, aucune ombre portée au sol, aucun texte. Style : Illustration tropicale en papier découpé, formes organiques sans angle droit, couleurs franches ; lagon #14B8A6, jungle #0B6B4F, hibiscus #FF4F79, mangue #FFB238, sable #FFF1D0.
