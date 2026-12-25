export const FAMILIES = ['mer', 'ville', 'montagne', 'transport', 'culture', 'fete', 'nature', 'travail', 'histoire', 'ailleurs'] as const;
export type Family = (typeof FAMILIES)[number];

export interface Place {
  id: string;
  name: string;
  family: Family;
  roles: string[];
}

/** famille : nom du lieu : neuf rôles, pour que dix joueurs aient tous un rôle différent. */
const RAW = `
mer : Bateau de croisière : Capitaine, Chef de cuisine, Pianiste du salon, Passager clandestin, Vacancière au mal de mer, Mécanicien des machines, Animatrice de pont, Jeune marié, Médecin de bord
mer : Plage : Sauveteuse, Vendeur de glaces, Surfeur, Enfant au château de sable, Dormeur en plein soleil, Joueuse de volleyball, Chercheuse de coquillages, Loueur de pédalos, Photographe
mer : Sous-marin : Commandant, Opératrice sonar, Cuisinier, Mécanicienne, Biologiste marin, Nouvelle recrue, Responsable du périscope, Journaliste invité, Infirmier
mer : Port de pêche : Pêcheuse, Poissonnier, Gardien de phare, Inspectrice sanitaire, Peintre du dimanche, Réparateur de filets, Patronne du café, Touriste matinal, Capitaine du port
ville : Restaurant : Chef étoilé, Serveuse, Critique gastronomique, Plongeur, Client pressé, Couple en rendez-vous, Sommelier, Apprentie pâtissière, Livreur
ville : Supermarché : Caissière, Gérant, Client sans liste, Boucher, Agente de sécurité, Enfant perdu, Démonstratrice de fromages, Commis aux étalages, Chasseur de rabais
ville : Hôtel : Réceptionniste, Portier, Femme d’affaires, Chef de cuisine, Détective privé, Vedette incognito, Préposé aux chambres, Touriste perdu, Directrice
ville : Banque : Guichetier, Directrice, Gardien, Client en colère, Conseillère en prêts, Convoyeur de fonds, Millionnaire, Informaticien, Enfant avec sa tirelire
montagne : Station de ski : Monitrice de ski, Débutant en chute libre, Pisteur-secouriste, Vendeuse de forfaits, Championne de slalom, Serveur du chalet, Conductrice de dameuse, Planchiste, Loueur de skis
montagne : Refuge d’altitude : Gardienne du refuge, Alpiniste, Randonneur épuisé, Guide de montagne, Photographe animalier, Ronfleur du dortoir, Scout, Météorologue, Berger
montagne : Observatoire : Astronome, Étudiante en physique, Chasseur d’extraterrestres, Technicien du télescope, Guide du soir, Écolière en visite, Gardien de nuit, Poète rêveur, Journaliste scientifique
montagne : Mine d’or : Mineur, Ingénieure, Géologue, Conducteur de wagonnet, Responsable de la dynamite, Inspecteur de sécurité, Chercheuse de pépites, Investisseur, Secouriste
montagne : Base polaire : Climatologue, Meneuse de chiens, Radio, Cuisinier, Spécialiste des manchots, Mécanicienne, Plongeur sous la glace, Photographe, Médecin
montagne : Atelier du père Noël : Père Noël, Lutin emballeur, Mère Noël, Dresseuse de rennes, Lutin en retard, Lectrice de lettres, Testeur de jouets, Mécanicien du traîneau, Enfant caché
transport : Avion : Pilote, Agente de bord, Passager peureux, Bébé qui pleure, Femme d’affaires, Voisin bavard, Copilote, Équipe sportive en voyage, Passager en première classe
transport : Train de nuit : Contrôleuse, Conducteur, Voyageuse sans billet, Cuisinier du wagon-restaurant, Romancière, Dormeur en pyjama, Violoniste, Étudiant en voyage, Diplomate
transport : Station-service : Pompiste, Camionneur, Famille en vacances, Mécanicienne, Motard, Automobiliste en panne, Caissier de nuit, Autostoppeuse, Livreur d’essence
transport : Aéroport : Douanière, Bagagiste, Voyageur en retard, Contrôleur aérien, Vendeuse hors taxes, Chauffeur avec une pancarte, Maître-chien, Agente d’embarquement, Pilote
culture : Musée : Gardienne de salle, Guide, Restaurateur de tableaux, Voleur en repérage, Étudiante en art, Touriste avec audioguide, Directeur, Sculptrice, Classe en sortie scolaire
culture : Théâtre : Comédienne, Metteur en scène, Souffleur, Costumière, Éclairagiste, Critique, Spectateur endormi, Ouvreuse, Machiniste
culture : Bibliothèque : Bibliothécaire, Étudiant en examens, Conteuse, Lecteur qui chuchote trop fort, Auteure en dédicace, Historien, Emprunteur en retard, Traductrice, Amateur de bandes dessinées
culture : Plateau de tournage : Réalisatrice, Cascadeur, Maquilleuse, Vedette capricieuse, Preneur de son, Figurante, Scénariste, Caméraman, Dresseuse d’animaux
fete : Cirque : Clown, Trapéziste, Jongleuse, Magicien, Dompteuse, Vendeur de maïs soufflé, Monsieur Loyal, Funambule, Enfant émerveillé
fete : Parc d’attractions : Opérateur des montagnes russes, Mascotte costumée, Enfant trop petit, Vendeuse de barbe à papa, Père au bord du malaise, Mécanicienne des manèges, Fantôme du train hanté, Photographe du parc, Adolescente intrépide
fete : Salle de mariage : Mariée, Marié, Traiteur, Témoin stressé, Disc-jockey, Belle-mère, Photographe, Fleuriste, Invité que personne ne connaît
fete : Festival de musique : Chanteuse, Batteur, Ingénieure du son, Fan au premier rang, Agent de sécurité, Vendeur de t-shirts, Campeur couvert de boue, Organisatrice, Journaliste musical
fete : Stade : Arbitre, Gardienne de but, Commentateur, Partisan maquillé, Entraîneuse, Ramasseur de balles, Vendeur de hot-dogs, Physiothérapeute, Mascotte de l’équipe
nature : Camping : Campeuse organisée, Vacancier qui a oublié sa tente, Gardien du site, Guitariste du feu de camp, Pêcheur, Enfant couvert de piqûres, Randonneuse, Propriétaire d’une autocaravane, Ornithologue
nature : Zoo : Soigneuse, Vétérinaire, Guide, Enfant qui imite les singes, Photographe, Vendeur de ballons, Directrice, Biologiste, Nettoyeur d’enclos
nature : Ferme : Agricultrice, Vétérinaire, Conducteur de tracteur, Apprentie, Marchand de bétail, Éleveuse de poules, Citadin en visite, Fromager, Cueilleuse de fraises
nature : Jungle : Exploratrice, Guide local, Botaniste, Photographe, Aventurier perdu, Cartographe, Chercheuse de temple, Piroguier, Spécialiste des serpents
travail : Hôpital : Chirurgienne, Infirmier, Patient dans le plâtre, Ambulancière, Visiteur avec des fleurs, Radiologue, Futur papa, Brancardier, Clown thérapeutique
travail : École : Enseignante, Directeur, Élève modèle, Élève en retard, Concierge, Cuisinière de la cafétéria, Professeur d’éducation physique, Remplaçante, Parent inquiet
travail : Caserne de pompiers : Capitaine, Conductrice du camion, Nouvelle recrue, Cuisinier de la caserne, Secouriste, Standardiste, Écolier en visite, Mécanicienne, Chat sauvé d’un arbre
travail : Chantier de construction : Grutière, Architecte, Maçon, Électricienne, Voisin qui se plaint, Contremaître, Conductrice de pelle mécanique, Inspecteur, Couvreur
travail : Tribunal : Juge, Avocate de la défense, Procureur, Accusé, Témoin surprise, Greffière, Jurée, Dessinateur d’audience, Journaliste
histoire : Château fort : Reine, Chevalier, Forgeron, Troubadour, Cuisinière, Garde des remparts, Prisonnier du donjon, Dame de compagnie, Archère
histoire : Bateau pirate : Capitaine au crochet, Vigie, Perroquet, Moussaillon, Cuisinier, Prisonnière, Canonnier, Navigatrice, Pirate au pied marin
histoire : Pyramide d’Égypte : Archéologue, Pharaon, Guide, Pilleur de tombes, Scribe, Touriste à dos de chameau, Ouvrier, Spécialiste des hiéroglyphes, Momie
histoire : Ville du Far West : Shérif, Hors-la-loi, Pianiste du saloon, Chercheuse d’or, Croque-mort, Maréchal-ferrant, Postière, Cow-boy, Barbier
histoire : Manoir hanté : Fantôme, Majordome, Héritière, Chasseur de fantômes, Médium, Vampire, Visiteur égaré, Jardinier inquiétant, Chat noir
histoire : École de magie : Directrice, Élève maladroit, Professeur de potions, Gardienne de la bibliothèque interdite, Concierge grincheux, Fantôme des couloirs, Dragon apprivoisé, Championne de balai, Vendeur de baguettes
ailleurs : Station spatiale : Commandante, Ingénieur, Touriste de l’espace, Biologiste, Astronaute en sortie, Médecin, Extraterrestre déguisé, Cuisinier en apesanteur, Pilote de navette
ailleurs : Colonie sur Mars : Commandante, Jardinier sous serre, Géologue, Conductrice de rover, Médecin, Touriste qui a le mal du pays, Robot de ménage, Enfant né sur Mars, Ingénieure radio
ailleurs : Base de lancement : Directrice de vol, Astronaute en combinaison, Ingénieur moteur, Météorologue, Journaliste en direct, Technicien de rampe, Cousine de l’astronaute, Gardien de nuit, Médecin de vol
ailleurs : Soucoupe volante : Capitaine à trois yeux, Copilote, Humain enlevé par erreur, Traductrice, Mécanicien, Cuisinière des étoiles, Cartographe de planètes, Touriste galactique, Vache téléportée
`;

export const PLACES: Place[] = RAW.trim().split('\n').map((line) => {
  const [family, name, roles] = line.split(' : ');
  return { id: name!, name: name!, family: family as Family, roles: roles!.split(', ') };
});
const BY_ID = new Map(PLACES.map((p) => [p.id, p]));
export const placeOf = (id: string): Place => BY_ID.get(id) ?? PLACES[0]!;
