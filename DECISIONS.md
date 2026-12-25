# Décisions

Choix faits quand le cahier des charges laissait une latitude. Le plus récent en bas de chaque section.

## Technique
- **Expo SDK 58.** C'est la version que prend en charge l'app Expo Go des stores (58.0.9 sur l'App Store, 58.0.7 sur le Play Store au moment du projet). Le SDK 59 est encore en bêta.
- **Aucune dépendance à un build natif.** Tous les modules natifs utilisés sont inclus dans Expo Go.
- **Pas de Lottie.** Les illustrations sont dessinées en SVG et animées avec Reanimated : fichiers plus légers, couleurs partagées avec le thème, rien à créditer. Seules les vues qui entourent les SVG bougent, jamais les tracés, pour tenir 60 images par seconde.
- **Les sons sont synthétisés** par `npm run sounds` et rangés dans le dossier `assets/` de chaque jeu. Aucun échantillon externe.
- **Les images à fournir** sont rangées dans `assets/images/` et branchées dans `src/assets/images.ts`. Une image absente laisse l'illustration SVG intégrée.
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
