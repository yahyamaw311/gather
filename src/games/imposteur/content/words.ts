/** Mot secret, puis indice volontairement vague que l'imposteur peut recevoir. */
type Entry = readonly [word: string, hint: string];

export interface Category {
  id: string;
  label: string;
  words: readonly Entry[];
}

export const CATEGORIES: readonly Category[] = [
  {
    id: 'table', label: 'À table',
    words: [
      ['Pizza', 'à partager'], ['Fondue', 'autour d’un feu'], ['Crêpe', 'on la retourne'], ['Sushi', 'petite bouchée'], ['Hamburger', 'entre deux'],
      ['Popcorn', 'ça saute'], ['Croissant', 'le matin'], ['Lasagnes', 'en étages'], ['Chocolat', 'on y résiste mal'], ['Omelette', 'il faut casser'],
      ['Moutarde', 'ça monte au nez'], ['Raclette', 'soir d’hiver'], ['Pastèque', 'plus lourd que prévu'], ['Ananas', 'il porte une couronne'], ['Spaghetti', 'ça s’enroule'],
      ['Miel', 'travail d’équipe'], ['Glace', 'il faut faire vite'], ['Couscous', 'plat du dimanche'], ['Frites', 'avec les doigts'], ['Avocat', 'mûr au mauvais moment'],
      ['Beurre', 'il fond'], ['Soupe', 'à la cuillère'], ['Poutine', 'après la soirée'], ['Oignon', 'plusieurs couches'], ['Noix de coco', 'dur à ouvrir'],
      ['Fromage', 'question d’odeur'], ['Sirop d’érable', 'au printemps'], ['Kebab', 'ça tourne'], ['Barbecue', 'fumée'], ['Limonade', 'jour de chaleur'],
    ],
  },
  {
    id: 'animaux', label: 'Animaux',
    words: [
      ['Pingouin', 'en tenue de soirée'], ['Kangourou', 'grand ressort'], ['Caméléon', 'discret'], ['Moustique', 'agaçant la nuit'], ['Paresseux', 'pas pressé'],
      ['Hérisson', 'à ne pas caresser'], ['Perroquet', 'il répète'], ['Dauphin', 'il aime jouer'], ['Escargot', 'toujours chez lui'], ['Girafe', 'vue dégagée'],
      ['Chauve-souris', 'la tête en bas'], ['Castor', 'bâtisseur'], ['Hippopotame', 'il prend son bain'], ['Abeille', 'très occupée'], ['Tortue', 'elle finit par arriver'],
      ['Zèbre', 'motif célèbre'], ['Crocodile', 'faux tronc d’arbre'], ['Araignée', 'artiste du fil'], ['Chameau', 'grande réserve'], ['Requin', 'musique inquiétante'],
      ['Coq', 'réveil'], ['Mouton', 'on le compte'], ['Loup', 'il chante la nuit'], ['Papillon', 'grande transformation'], ['Pieuvre', 'plein de bras'],
      ['Écureuil', 'il cache ses provisions'], ['Orignal', 'panneau de route'], ['Hamster', 'il court sur place'], ['Taupe', 'elle creuse'], ['Vache', 'elle regarde passer les trains'],
    ],
  },
  {
    id: 'lieux', label: 'Lieux',
    words: [
      ['Plage', 'il y en a partout dans les chaussures'], ['Aéroport', 'longues attentes'], ['Bibliothèque', 'chut'], ['Hôpital', 'on préfère en sortir'], ['Cinéma', 'dans le noir'],
      ['Désert', 'peu de voisins'], ['Piscine', 'ne pas courir'], ['Prison', 'on compte les jours'], ['Musée', 'ne pas toucher'], ['Métro', 'aux heures de pointe'],
      ['Phare', 'il guide'], ['Cimetière', 'très calme'], ['Volcan', 'il dort parfois'], ['Casino', 'pas d’horloge'], ['Camping', 'nuit bruyante'],
      ['Château', 'courants d’air'], ['Ascenseur', 'silence gênant'], ['Zoo', 'visite en famille'], ['Boulangerie', 'bonne odeur'], ['Patinoire', 'chutes fréquentes'],
      ['Grotte', 'écho'], ['Cuisine', 'cœur de la maison'], ['Grenier', 'souvenirs'], ['Gratte-ciel', 'vertige'], ['Île', 'il faut un bateau'],
      ['Station-service', 'arrêt rapide'], ['Coiffeur', 'devant le miroir'], ['Théâtre', 'trois coups'], ['Parc d’attractions', 'cris de joie'], ['Laverie', 'ça tourne'],
    ],
  },
  {
    id: 'metiers', label: 'Métiers',
    words: [
      ['Pompier', 'il descend vite'], ['Dentiste', 'bouche ouverte'], ['Boulanger', 'il se lève tôt'], ['Astronaute', 'loin du bureau'], ['Facteur', 'il connaît les chiens'],
      ['Magicien', 'il a un truc'], ['Juge', 'il tranche'], ['Plombier', 'on l’appelle en urgence'], ['Pilote', 'la tête dans les nuages'], ['Professeur', 'grandes vacances'],
      ['Jardinier', 'les mains dans la terre'], ['Photographe', 'dites cheese'], ['Détective', 'il suit'], ['Clown', 'grandes chaussures'], ['Chirurgien', 'main sûre'],
      ['Serveur', 'bon équilibre'], ['Bûcheron', 'chemise à carreaux'], ['Mannequin', 'il marche beaucoup'], ['Vétérinaire', 'patients qui mordent'], ['Archéologue', 'patience et pinceau'],
      ['Cascadeur', 'il tombe bien'], ['Bijoutier', 'à la loupe'], ['Apiculteur', 'drôle de chapeau'], ['Tatoueur', 'pour la vie'], ['Chef d’orchestre', 'une baguette'],
      ['Garde du corps', 'lunettes noires'], ['Livreur', 'il sonne'], ['Météorologue', 'il se trompe parfois'], ['Espion', 'il ment bien'], ['Arbitre', 'jamais aimé'],
    ],
  },
  {
    id: 'objets', label: 'Objets du quotidien',
    words: [
      ['Parapluie', 'souvent oublié'], ['Télécommande', 'dans le canapé'], ['Brosse à dents', 'deux minutes'], ['Réveil', 'mal-aimé'], ['Miroir', 'il dit la vérité'],
      ['Ciseaux', 'ça coupe court'], ['Oreiller', 'le côté frais'], ['Clé', 'introuvable'], ['Lunettes', 'sur le nez'], ['Valise', 'elle doit fermer'],
      ['Bougie', 'elle diminue'], ['Échelle', 'porte malheur'], ['Aspirateur', 'le chat déteste'], ['Marteau', 'attention aux doigts'], ['Chaussette', 'il en manque une'],
      ['Frigo', 'on l’ouvre sans raison'], ['Balai', 'ça vole, paraît-il'], ['Agenda', 'bonnes résolutions'], ['Lampe de poche', 'panne de courant'], ['Tire-bouchon', 'il danse'],
      ['Rideau', 'il cache'], ['Portefeuille', 'souvent trop plat'], ['Ventilateur', 'du vent'], ['Tapis', 'on y cache la poussière'], ['Horloge', 'elle tourne'],
      ['Poubelle', 'à tour de rôle'], ['Thermos', 'bien isolé'], ['Boussole', 'elle garde le nord'], ['Fer à repasser', 'faux plis'], ['Écharpe', 'autour du cou'],
    ],
  },
  {
    id: 'loisirs', label: 'Sports et loisirs',
    words: [
      ['Football', 'onze'], ['Tennis', 'aller-retour'], ['Judo', 'une ceinture'], ['Surf', 'il faut attendre'], ['Escalade', 'ne regarde pas en bas'],
      ['Échecs', 'réflexion'], ['Hockey', 'sourire incomplet'], ['Bowling', 'chaussures prêtées'], ['Yoga', 'respire'], ['Karaoké', 'il faut du courage'],
      ['Pêche', 'silence et patience'], ['Boxe', 'gants'], ['Ski', 'tire-fesses'], ['Marathon', 'le mur'], ['Trampoline', 'ça remonte'],
      ['Tricot', 'une maille'], ['Puzzle', 'il manque une pièce'], ['Danse', 'marcher sur les pieds'], ['Natation', 'en ligne'], ['Cache-cache', 'compter jusqu’à cent'],
      ['Escrime', 'touché'], ['Golf', 'petite voiture'], ['Parachute', 'premier pas difficile'], ['Randonnée', 'encore dix minutes'], ['Jeu vidéo', 'encore une partie'],
      ['Poterie', 'mains sales'], ['Basketball', 'ça aide d’être grand'], ['Patinage artistique', 'les juges'], ['Magie', 'rien dans les mains'], ['Pétanque', 'à l’ombre'],
    ],
  },
  {
    id: 'nature', label: 'Nature et météo',
    words: [
      ['Arc-en-ciel', 'après'], ['Avalanche', 'pas de bruit'], ['Cactus', 'peu d’arrosage'], ['Tornade', 'elle emporte tout'], ['Champignon', 'à vérifier'],
      ['Étoile filante', 'un vœu'], ['Cascade', 'ça tombe'], ['Brouillard', 'on roule doucement'], ['Tournesol', 'il suit'], ['Marée', 'elle revient'],
      ['Éclair', 'un, deux, trois…'], ['Sapin', 'une fois par an'], ['Neige', 'école fermée'], ['Tremblement de terre', 'secousse'], ['Lune', 'grand disque'],
      ['Rose', 'attention en la prenant'], ['Orage', 'sous la couette'], ['Coquillage', 'à l’oreille'], ['Feuille morte', 'en tas'], ['Glacier', 'il recule'],
      ['Boue', 'bottes'], ['Aurore boréale', 'spectacle rare'], ['Rivière', 'elle connaît le chemin'], ['Canicule', 'volets fermés'], ['Trèfle', 'chance'],
      ['Sable', 'grain'], ['Nuage', 'on y voit des formes'], ['Bambou', 'il pousse vite'], ['Soleil', 'ne pas le fixer'], ['Pissenlit', 'on souffle'],
    ],
  },
  {
    id: 'fetes', label: 'Fêtes et moments de vie',
    words: [
      ['Mariage', 'grand jour'], ['Anniversaire', 'une de plus'], ['Déménagement', 'on compte ses vrais amis'], ['Halloween', 'sonner aux portes'], ['Noël', 'sous l’arbre'],
      ['Permis de conduire', 'deuxième essai'], ['Premier rendez-vous', 'mains moites'], ['Examen', 'trou de mémoire'], ['Vacances', 'trop courtes'], ['Entretien d’embauche', 'veste propre'],
      ['Nouvel An', 'compte à rebours'], ['Rentrée', 'cahiers neufs'], ['Panne de voiture', 'au pire moment'], ['Coup de soleil', 'rouge'], ['Naissance', 'nuits courtes'],
      ['Diplôme', 'photo officielle'], ['Pique-nique', 'fourmis'], ['Feu d’artifice', 'oh !'], ['Carnaval', 'qui est-ce ?'], ['Retraite', 'enfin'],
      ['Embouteillage', 'patience'], ['Sieste', 'juste cinq minutes'], ['Régime', 'dès lundi'], ['Coup de foudre', 'sans prévenir'], ['Dispute', 'le ton monte'],
      ['Fou rire', 'contagieux'], ['Cauchemar', 'soulagement au réveil'], ['Fête surprise', 'chut, ça arrive'], ['Grasse matinée', 'pas de réveil'], ['Poisson d’avril', 'dans le dos'],
    ],
  },
  {
    id: 'histoires', label: 'Personnages et histoires',
    words: [
      ['Vampire', 'invité seulement'], ['Sirène', 'moitié-moitié'], ['Pirate', 'une carte'], ['Fantôme', 'il traverse'], ['Dragon', 'haleine chaude'],
      ['Père Noël', 'une nuit de travail'], ['Zombie', 'lent mais têtu'], ['Cendrillon', 'couvre-feu'], ['Dracula', 'il évite le soleil'], ['Robin des Bois', 'partage'],
      ['Pinocchio', 'ça se voit'], ['Sorcière', 'un chaudron'], ['Super-héros', 'double vie'], ['Licorne', 'une seule'], ['Momie', 'bien emballée'],
      ['Sherlock Holmes', 'élémentaire'], ['Extraterrestre', 'visiteur'], ['Chevalier', 'costume lourd'], ['Lutin', 'petite taille'], ['Génie', 'trois'],
      ['Petit Chaperon rouge', 'mauvaise rencontre'], ['Ogre', 'gros appétit'], ['Robot', 'sans émotion'], ['Cléopâtre', 'un nez'], ['Cupidon', 'il vise'],
      ['Napoléon', 'main dans la veste'], ['Tarzan', 'il crie'], ['Peter Pan', 'jamais grand'], ['Loup-garou', 'une fois par mois'], ['Yéti', 'traces'],
    ],
  },
  {
    id: 'techno', label: 'Transport et technologie',
    words: [
      ['Vélo', 'ça ne s’oublie pas'], ['Sous-marin', 'pas de fenêtre'], ['Drone', 'vu d’en haut'], ['Train', 'à l’heure, parfois'], ['Fusée', 'compte à rebours'],
      ['Montgolfière', 'au gré du vent'], ['Ordinateur', 'redémarrer'], ['Mot de passe', 'oublié'], ['Selfie', 'bras tendu'], ['Trottinette', 'sur le trottoir'],
      ['Satellite', 'il tourne'], ['Écouteurs', 'emmêlés'], ['GPS', 'faites demi-tour'], ['Taxi', 'le compteur'], ['Hélicoptère', 'bruyant'],
      ['Imprimante', 'jamais quand il faut'], ['Emoji', 'jaune'], ['Télescope', 'un seul œil'], ['Tracteur', 'on le suit longtemps'], ['Voilier', 'penché'],
      ['Batterie', 'toujours trop basse'], ['Wi-Fi', 'première question'], ['Ambulance', 'on la laisse passer'], ['Caméra', 'elle tourne'], ['Moto', 'casque'],
      ['Intelligence artificielle', 'elle répond'], ['Microphone', 'un, deux, un, deux'], ['Grue', 'très haute'], ['Calculatrice', 'on triche avec'], ['Paquebot', 'ville flottante'],
    ],
  },
];

export const ALL_WORDS = CATEGORIES.flatMap((c) => c.words.map(([word, hint]) => ({ word, hint, category: c.id })));

export function wordsFor(categories: readonly string[]) {
  const chosen = categories.length === 0 ? ALL_WORDS : ALL_WORDS.filter((w) => categories.includes(w.category));
  return chosen.length > 0 ? chosen : ALL_WORDS;
}

export function categoryLabel(id: string): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? '';
}
