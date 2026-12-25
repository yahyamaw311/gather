# Direction artistique de Gather

Une règle domine tout : **une capture sans texte doit suffire à reconnaître le jeu.** On partage la plomberie
(joueurs, audio, minuterie, sauvegarde, zone tactile sans style), jamais l'apparence. Chaque jeu possède sa trousse
d'interface (`ui.tsx`), ses décors (`art.tsx`), sa transition d'écran (`Cover`) et sa structure de page.

| Jeu demandé | Nom dans l'app | Monde | Structure d'écran | Transition |
|---|---|---|---|---|
| (accueil) | **Gather** | Nappe à carreaux, table ronde | Table illustrée + grille d'affiches | La carte s'agrandit |
| Imposteur | **Faux Frère** | Ruelle et salle d'identification au néon | Mur gradué, suspects alignés | Store vénitien |
| Loup-garou | **Valbrume** | Conte gothique, forêt et lune | Paysage plein écran, ogives, cartes de tarot | Bancs de brume |
| Undercover | **Double Fond** | Bureau d'espion des années 60 | Chemises, fiches, polaroïds posés sur un bureau | Chemise cartonnée qui se referme |
| Espion | **Terra Incognito** | Carte de voyage, passeports | Carte marine + document officiel | L'avion tire la mer |
| Mot sur le front | **Tête d'affiche** | Plateau télé | Paysage, enseigne à ampoules | Rayons et anneaux concentriques |
| Mots interdits | **BZZT !** | Bande dessinée pop art | Cases de BD à contour noir | Éclat d'onomatopée |
| Mimes | **Les Trois Coups** | Théâtre à l'italienne | Scène encadrée par les rideaux | Rideaux |
| Action ou vérité | **Tourne-Minuit** | Fête sur un toit | Bouteille au centre du cercle | Iris de lumière chaude |
| Je n'ai jamais | **L'Île Jamais** | Île tropicale | Pile de cartes à balayer dans la jungle | Grandes feuilles et vague |

---

## Gather (hub)
- **Idée** : un seul téléphone au milieu d'une table, des amis autour. La table vue de dessus est la signature : les avatars du groupe y sont assis pour de vrai.
- **Palette** : crème `#FBF1DE`, vert bouteille `#0E4B43`, tomate `#F2542D`, moutarde `#F5B82E`, ciel `#8CC7D6`.
- **Polices** : Bricolage Grotesque (titres), Figtree (texte).
- **Formes** : carreaux vichy, assiettes rondes, étiquettes.
- **Mouvement** : souple, léger balancement, cartes qui respirent.
- **Son** : marimba doux, basse ronde, petites percussions de table.

## 1. Faux Frère — Imposteur
- **Idée** : une salle d'identification, la nuit. Un tube néon qui grésille, un mur gradué, une silhouette de trop.
- **Palette** : noir `#0B0406`, sang `#5C0613`, néon `#FF2440`, rose brûlé `#FF8A94`, blanc froid `#F6ECEA`.
- **Polices** : Big Shoulders Black (titres étroits, police scientifique), Barlow (texte).
- **Formes** : lignes horizontales de toise, coins coupés, tubes lumineux.
- **Mouvement** : sec ; grésillement, balayage de lampe, coupures nettes.
- **Son** : bourdon électrique, basse pulsée, battement de cœur dans les dernières secondes.
- **Signature** : le Faux Frère, silhouette souriante qui tient un masque.

## 2. Valbrume — Loup-garou
- **Idée** : un livre de contes gothique dont le village change avec la nuit et le jour.
- **Palette** : nuit `#0A0F24` `#1A2450`, lune `#F6E8BF`, brume `#93A7CC`, braise `#E8893D`, aube `#F5B994`, sang `#9B1C31`.
- **Polices** : Grenze Gotisch (titres gothiques), Alegreya (récit).
- **Formes** : arcs brisés, cartes de tarot ornées, vitraux.
- **Mouvement** : lent, parallaxe à cinq plans, brume, lune qui monte ; fondu nuit/jour.
- **Son** : vent, grillons, chœur, hurlement lointain ; cloche et luth le jour. L'ambiance de nuit est volontairement dense pour couvrir les gestes.
- **Signature** : la lune, dont la phase avance avec les nuits.

## 3. Double Fond — Undercover
- **Idée** : le bureau d'un service secret en 1962 : dossiers, polaroïds, tampons, lampe verte.
- **Palette** : kraft `#D8B878`, papier `#F3E7CB`, sous-main `#2F4A3C`, encre `#2A251E`, tampon `#B3281E`, laiton `#B78A3A`.
- **Polices** : Special Elite (machine à écrire), Saira Stencil One (marquage).
- **Formes** : onglets, trombones, bandes caviardées, coins de photo.
- **Mouvement** : objets lourds : ça glisse, ça claque, ça tamponne. Texte tapé lettre par lettre.
- **Son** : contrebasse et vibraphone, balais ; touches, retour chariot, tampon.
- **Signature** : la mallette à double fond.

## 4. Terra Incognito — Espion
- **Idée** : un tour du monde dont un passager ignore la destination.
- **Palette** : mer `#BFE0DC`, marine `#12314F`, sable `#F4DFB4`, corail `#E8603C`, forêt `#3F8F7B`, or `#D7A33E`.
- **Polices** : Josefin Sans (affiche de voyage), B612 Mono (carte d'embarquement).
- **Formes** : méridiens, pointillés d'itinéraire, perforations, tampons ronds.
- **Mouvement** : dérive de carte, tracé d'itinéraire, pages de passeport.
- **Son** : guitare voyageuse, rythme de rail, carillon d'embarquement.
- **Signature** : dix décors d'affiche de voyage, un par famille de lieux.

## 5. Tête d'affiche — Mot sur le front
- **Idée** : l'enseigne de l'émission, c'est toi. Menus en portrait, spectacle en paysage.
- **Palette** : bleu studio `#1226AA`, cyan `#21D4FD`, magenta `#FF2E93`, citron `#D9FF3F`, ampoule `#FFE9A8`. Vert plein écran = trouvé, orange = passé.
- **Polices** : Bungee (enseigne), Lexend (texte).
- **Formes** : cadre d'ampoules, rayons, estrade en perspective.
- **Mouvement** : rebonds, chenillard, impacts plein écran.
- **Son** : funk de plateau, cuivres, buzzer et cloche.
- **Signature** : Micro Max, le micro à lunettes.

## 6. BZZT ! — Mots interdits
- **Idée** : une planche de BD en quatre couleurs dont le héros est un énorme buzzer.
- **Palette** : papier `#FFFDF2`, encre `#111111`, jaune `#FFE100`, cyan `#00AEEF`, magenta `#EC008C`, rouge `#ED1C24`.
- **Polices** : Bangers (onomatopées), Comic Neue Bold (bulles).
- **Formes** : contours noirs épais, ombres décalées, trames de points, bulles, éclats.
- **Mouvement** : cases qui claquent, tremblement, écrasement du buzzer.
- **Son** : rock de garage, « bzzt », « pop », « swish ».
- **Signature** : le buzzer rouge géant avec un visage.

## 7. Les Trois Coups — Mimes
- **Idée** : trois coups de brigadier, trois manches, un théâtre à l'italienne.
- **Palette** : velours `#A3142B`, or `#E0A93B`, crème `#FFF3DC`, planches `#8A5A33`, bleu nuit `#1C2A4A`.
- **Polices** : Limelight (affiche), Lora (programme).
- **Formes** : drapés, cadre de scène doré, billets, programme.
- **Mouvement** : rideaux, poursuite lumineuse, saluts.
- **Son** : valse en pizzicati, trois coups, applaudissements.
- **Signature** : Pierrot, mime en marinière.

## 8. Tourne-Minuit — Action ou vérité
- **Idée** : un toit d'immeuble en été, guirlandes, coucher de soleil qui traîne, une bouteille au centre.
- **Palette** : couchant `#FF7A2F` `#FF3D5E` `#FFC445`, nuit chaude `#3A0D22`, crème `#FFEBD2`. Dégradés chauds uniquement ici.
- **Polices** : Shrikhand (titre), Outfit (texte).
- **Formes** : cercles, confettis, guirlandes.
- **Mouvement** : rotation avec inertie, confettis, rebonds mous.
- **Son** : house chaleureuse, tintement de verre, trompette de fête.
- **Signature** : la bouteille, avec une vraie inertie et des frottements.

## 9. L'Île Jamais — Je n'ai jamais
- **Idée** : une île où l'on avoue tout. Noix de coco pour compter les vies.
- **Palette** : lagon `#14B8A6`, jungle `#0B6B4F`, hibiscus `#FF4F79`, mangue `#FFB238`, sable `#FFF1D0`.
- **Polices** : Titan One (titres ronds), Grandstander (texte à la main).
- **Formes** : galets, feuilles, vagues ; aucun angle droit.
- **Mouvement** : balancement, élastique, cartes à balayer.
- **Son** : steel-drum, ukulélé, vagues.
- **Signature** : Coco le toucan.

---

## Règles communes
- Boutons d'au moins 48 px ; mot secret aussi gros que la largeur le permet ; contraste 4,5:1 pour le texte.
- Les illustrations sont des SVG statiques posés dans des vues animées : on anime des transformations et des opacités, jamais les tracés.
- Animations réduites : boucles figées, transitions en simple fondu.
- Un secret n'est monté dans l'arbre que pendant l'appui.
- Les émojis ne servent jamais d'illustration.
