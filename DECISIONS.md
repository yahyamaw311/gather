# Décisions

Choix faits quand le cahier des charges laissait une latitude. Le plus récent en bas de chaque section.

## Technique
- **Expo SDK 58.** C'est la version que prend en charge l'app Expo Go des stores (58.0.9 sur l'App Store, 58.0.7 sur le Play Store au moment du projet). Le SDK 59 est encore en bêta.
- **Aucune dépendance à un build natif.** Tous les modules natifs utilisés sont inclus dans Expo Go.
- **Pas de Lottie.** Les illustrations sont dessinées en SVG et animées avec Reanimated : fichiers plus légers, couleurs partagées avec le thème, rien à créditer. Seules les vues qui entourent les SVG bougent, jamais les tracés, pour tenir 60 images par seconde.
- **Les sons sont synthétisés** par `npm run sounds` et rangés dans le dossier `assets/` de chaque jeu. Aucun échantillon externe.
- **Les images** sont rangées par style dans `assets/images/` et branchées dans `src/assets/images-par-style.ts`. Une image absente laisse l'illustration SVG intégrée.
- **Orientation.** L'app est en portrait ; seul le jeu « mot sur le front » passe en paysage. iOS 27 peut ignorer la demande de rotation : le jeu tourne alors son contenu lui-même.
- **Version web.** Elle sert seulement à vérifier les écrans pendant le développement. La cible reste iPhone et Android.
- **Sauvegarde.** L'état complet d'une partie est écrit à chaque action. Une sauvegarde d'une ancienne version du moteur est ignorée plutôt que mal relue.

## Hub
- Noms originaux : Faux Frère, Valbrume, Double Fond, Terra Incognito, Tête d'affiche, BZZT !, Les Trois Coups, Tourne-Minuit, L'Île Jamais. Le genre du jeu (« Imposteur », « Loup-garou »…) reste écrit et trouvable par la recherche.
- Le groupe garde l'ordre de la table, puisque le téléphone passe de main en main. Il accepte 24 personnes ; dans chaque jeu, on retire quelqu'un d'une touche.
- « Jeu au hasard » respecte les filtres et la taille du groupe ; si aucun jeu ne convient, il pioche dans les jeux affichés.

## Faux Frère (imposteur)
- Les imposteurs sont toujours moins nombreux que les innocents : 1 jusqu'à 4 joueurs, 2 dès 5, 3 dès 7, 4 dès 9.
- Deux façons de finir : un seul vote, ou des éliminations jusqu'à ce que tous les imposteurs soient sortis ou aussi nombreux que les innocents.
- Une égalité ouvre un second tour entre les personnes à égalité. Une deuxième égalité ne sort personne.
- La devinette de l'imposteur accepte les accents et majuscules différents. Le groupe peut aussi accepter une réponse équivalente d'une touche.

## Valbrume (loup-garou)
- **Composition.** Une proposition équilibrée existe pour chaque taille de 6 à 16. On peut la modifier ; les villageois complètent toujours la table et une balance indique qui est avantagé. Les loups restent minoritaires au départ.
- **Ordre de la nuit** : Garde, Voyante, Loups, Sorcière. Un rôle éliminé est encore appelé, avec une attente au hasard de 7 à 17 secondes selon le rôle.
- **Cupidon** joue avant la première nuit, puis chacun lit en secret une lettre qui dit s'il est amoureux. Ainsi les amoureux se connaissent sans que personne ne se trahisse en ouvrant les yeux.
- **Couple mixte** (un loup et une autre carte) : il gagne seul s'il reste les deux derniers en vie. La lettre le précise, car son but change. Un couple du même camp gagne avec son camp.
- **Sorcière** : elle peut se sauver elle-même et utiliser ses deux potions la même nuit. La protection du Garde n'arrête pas le poison.
- **Garde** : il peut se protéger lui-même, jamais la même personne deux nuits de suite.
- **Petite Fille** : la règle est physique, comme autour d'une vraie table. La voix lui rappelle qu'elle peut entrouvrir les yeux pendant le tour des loups.
- **Victoire des loups** : quand il ne reste qu'eux, ou quand ils sont au moins aussi nombreux que les autres et que plus rien ne peut les arrêter. Un Chasseur vivant, un poison restant ou un couple mixte font continuer la partie.
- **Égalité au vote** : un second tour entre les personnes à égalité ; si elle se répète, personne n'est éliminé.
- **Interruption de la nuit** (appel, app en arrière-plan, règles ouvertes) : retour à un écran neutre, puis le rôle en cours est rappelé depuis le début.
- La police Grenze Gotisch a remplacé Pirata One, dont les majuscules se lisaient mal à bout de bras.

## Images fournies
- Les SVG de l'app sont des illustrations de secours. Une image fournie les remplace par une ligne dans `src/assets/images-par-style.ts`.
- Les décors `hero.*` n'ont pas de personnage : la mascotte est une image séparée, animée par-dessus.
- `hub.table` remplace la table seule. Les avatars restent assis autour : fond transparent, table ronde centrée, qui occupe environ 70 % de la largeur du carré.
- `loup.nuit` et `loup.jour` remplacent le ciel et le paysage. L'app dessine la lune (phase selon la nuit), le soleil (temps du débat) et un banc de brume par-dessus : le ciel de ces images doit rester vide.
- `loup.role.*` se place dans la fenêtre en ogive de la carte, sous le cadre et le nom.
- `imposteur.corps` est un buste sans tête sur fond transparent : l'avatar et la pancarte du prénom sont posés dessus.

## Double Fond (Undercover)
- Rôles : agents (même mot), taupes (mot voisin, sans le savoir), Page blanche (aucun mot, dès 5 joueurs). Les intrus sont toujours minoritaires au départ : au plus (n − 1) / 2, arrondi vers le bas.
- L'écran secret ne dit jamais à une taupe qu'elle en est une. La Page blanche ne parle jamais en premier au premier tour.
- Fin : tous les intrus sortis (agents gagnants), ou un seul agent restant (intrus gagnants). La Page blanche éliminée gagne si elle devine le mot.
- Égalité : un second tour entre les personnes à égalité ; nouvelle égalité, personne ne sort.
- Points : agents 2 ; taupe survivante 5 ; Page blanche 5 si elle survit, 6 si elle devine. Ils s'additionnent d'une mission à l'autre.
- Un test garantit qu'aucun mot de taupe n'est accepté par la tolérance aux fautes à la place du mot des agents.

## Terra Incognito (Espion)
- 46 lieux de 9 rôles : à 10 joueurs, chaque voyageur a un rôle différent.
- Une liste de 12, 20 ou 30 destinations possibles, triée par ordre alphabétique, est consultable par tous.
- Une accusation par personne et par voyage. La personne accusée ne vote pas. Majorité stricte ou unanimité, au choix.
- L'espion peut se dévoiler à tout moment. Une fausse déclaration fait gagner l'espion, sinon elle servirait à prouver son innocence.
- Temps écoulé : vote final à main levée, un second tour en cas d'égalité, puis l'espion s'échappe.
- Points : voyageurs 1, plus 1 pour une accusation juste ; espion 4 (lieu trouvé, innocent condamné ou fausse déclaration) ou 2 (fuite, ou lieu trouvé après avoir été démasqué).

## Tête d'affiche (Mot sur le front)
- Les menus restent en portrait, le spectacle passe en paysage. Si le système ignore la demande de rotation (possible sur iOS 27), le jeu tourne lui-même son contenu, du bon côté.
- La calibration est automatique : la position tenue pendant le décompte devient la position « droite ». Il faut dépasser 35° pour répondre, puis revenir sous 18° pendant un court instant avant la réponse suivante. Un délai de 600 ms évite les doubles détections.
- Les boutons « Trouvé » et « Passer » restent toujours affichés. Sans capteur, le jeu se joue entièrement avec eux.
- Une interruption (règles, sortie, appel) arrête le temps. À la reprise, un nouveau décompte a lieu et le mot déjà vu est remplacé.
- Le bilan se corrige mot par mot, y compris le dernier mot affiché quand le temps s'arrête.

## Équipes (BZZT ! et Les Trois Coups)
- De 2 à 4 équipes d'au moins deux personnes, tirées au hasard, modifiables d'une touche et mémorisées. Les tailles ne diffèrent que d'une personne au tirage, mais le groupe peut les déséquilibrer.
- La personne qui fait deviner change à chaque passage de son équipe.

## BZZT ! (Mots interdits)
- Mot trouvé : un point pour l'équipe. Mot interdit : un point pour l'équipe qui surveille, plutôt qu'un point en moins, pour que les scores ne descendent jamais.
- Passes : 1, 3 ou 5 par tour, au choix. Aucune passe n'est rendue si la carte est ensuite corrigée au bilan.
- Une pause cache la carte et arrête le temps : personne ne peut réfléchir gratuitement.
- Égalité finale : le groupe peut jouer une manche de plus, autant de fois que nécessaire.

## Les Trois Coups (Mimes)
- Acte I : décrire. Acte II : un seul mot. Acte III : mimer. Le même paquet de 20, 30 ou 40 cartes est remélangé à chaque acte.
- Une carte passée va sous la pile. Passer est illimité, mais le temps continue. Une faute se règle de la même façon.
- L'acte finit avec la dernière carte. Le temps restant est perdu et l'équipe suivante ouvre l'acte suivant.
- Égalité finale : un rappel mimé de 9 cartes, entre les équipes en tête seulement. Le nombre impair empêche une nouvelle égalité à deux.

## Cartes personnelles et niveaux (Tourne-Minuit et L'Île Jamais)
- Trois niveaux : Famille, Amis, Audacieux. « Amis » reprend aussi les cartes Famille, « Audacieux » reprend celles d'Amis. Une partie Famille ne montre jamais une carte des autres niveaux.
- Les cartes écrites par le groupe restent sur le téléphone (200 au maximum par jeu, 140 caractères) et sortent environ une fois sur trois. On peut les couper d'une touche.
- Aucun jeu ne parle d'alcool, ni comme règle, ni comme gage.

## Tourne-Minuit (Action ou vérité)
- **La bouteille obéit à une vraie équation de mouvement** : frottement sec de la table et frottement de l'air. L'angle est calculé par la solution exacte, donc l'arrêt est le même à 30 ou à 120 images par seconde. Le geste du doigt donne la vitesse ; un aléa de ±10 % empêche de viser.
- **Tirage au hasard** : des lampions s'allument tour à tour. Les personnes les moins appelées ont deux chances, et personne ne passe deux fois de suite (sauf à deux).
- **Une soirée a une fin** : 12, 20 ou 32 tours, de 20 h à minuit. Le ciel passe du couchant à la nuit. À minuit, chacun reçoit un titre bienveillant.
- **Passer** est toujours possible, sans gage. Une autre carte peut être demandée une fois par tour.
- Un chrono apparaît quand la carte donne une durée.

## L'Île Jamais (Je n'ai jamais)
- Deux modes : noix de coco (un aveu en coûte une, la dernière personne qui en garde gagne) ou aventures (un aveu rapporte un point, sur 15, 20 ou 30 cartes).
- Balayer à droite valide la carte et les aveux ; balayer à gauche la saute sans rien compter. Des boutons font la même chose.
- Les dernières personnes tombées sur la même carte partagent la victoire.
- La dernière carte peut être annulée, y compris juste après une chute.
- Aux points, les personnes les plus sages ont aussi leur mention : ne rien avoir fait n'est pas perdre.

## Quitter une partie
- La partie est enregistrée à chaque action. Quitter ne change donc rien à l'écran du jeu : il reste tel quel jusqu'au retour à l'accueil, et « Reprendre » apparaît à la prochaine ouverture.

## Polices
- Chaque police se charge séparément, avec quatre essais. Si une seule manque, les autres jeux gardent la leur et l'app s'ouvre quand même.

## Deux styles d'images
- Le joueur choisit **Pellicule** (rendu 3D) ou **Sérigraphie** (affiche imprimée) dans les réglages, avec un aperçu de trois cartes. Le changement est immédiat, vaut pour l'accueil et les neuf jeux, et reste en mémoire. Pellicule est le choix de départ.
- Les deux styles ont les mêmes noms, dimensions et transparences : en changer ne déplace rien à l'écran.
- Les images du style choisi sont copiées en local après l'ouverture, comme les sons : dans Expo Go, on peut ensuite couper le réseau.
- **Accueil** : un voile de la couleur du jeu passe sous le nom de chaque carte. Il reste lisible quel que soit le détail de l'image.
- **Valbrume** : l'écran-titre montre la rue du village et une brume qui glisse. Le loup dessiné en SVG ne sert plus que de secours : posé sur une image en relief, il paraissait plat.
- **Personnages détourés** : ils sont entourés de vide dans le fichier. `ArtSlot` accepte donc un `zoom` qui agrandit l'image sans changer la mise en page ni le dessin de secours.
- L'écran des réglages a perdu son poste de radio dessiné : l'aperçu des deux styles l'illustre déjà.
- **Terra Incognito** : la barre d'état passe en clair sur l'écran-titre, car le haut de l'image est sombre.
