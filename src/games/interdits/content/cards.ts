export interface Card {
  word: string;
  taboo: string[];
}

/** mot : cinq mots interdits. */
const RAW = `
pizza : Italie, fromage, tomate, pepperoni, four
crêpe : poêle, farine, Bretagne, sucre, plat
croissant : beurre, boulangerie, matin, France, lune
chocolat : cacao, sucré, noir, lait, tablette
fromage : lait, vache, camembert, raclette, souris
poutine : frites, sauce, fromage, Québec, gras
sushi : Japon, poisson, riz, cru, baguettes
crème glacée : froid, cornet, vanille, été, dessert
miel : abeille, sucré, ruche, ours, pot
sirop d’érable : arbre, sucre, Canada, cabane, crêpe
café : boire, matin, tasse, réveiller, noir
soupe : bol, cuillère, chaud, légumes, bouillon
œuf : poule, coquille, jaune, omelette, Pâques
pain : boulanger, baguette, farine, tranche, sandwich
banane : jaune, singe, fruit, peau, glisser
fraise : rouge, fruit, confiture, été, crème
carotte : orange, lapin, légume, yeux, bonhomme de neige
oignon : pleurer, couper, légume, soupe, couches
citron : jaune, acide, limonade, fruit, presser
champignon : forêt, chapeau, pied, cueillir, pizza
maïs soufflé : cinéma, grain, beurre, éclater, collation
gâteau : anniversaire, bougies, dessert, four, sucré
salade : verte, feuilles, vinaigrette, laitue, légumes
spaghettis : pâtes, Italie, sauce, longs, bolognaise
hamburger : viande, pain, frites, restaurant rapide, steak
moutarde : jaune, piquant, hot-dog, condiment, Dijon
piment : piquant, rouge, brûler, bouche, Mexique
bonbon : sucré, enfant, dent, Halloween, sucer
barbe à papa : rose, sucre, foire, bâton, collant
raclette : fromage, fondu, pommes de terre, hiver, Suisse
chien : animal, aboyer, os, laisse, chat
chat : miauler, souris, moustaches, chien, griffes
éléphant : trompe, gris, gros, Afrique, mémoire
girafe : cou, long, Afrique, taches, haut
kangourou : Australie, poche, sauter, bébé, boxe
pingouin : froid, glace, oiseau, noir et blanc, banquise
requin : dents, mer, aileron, dangereux, poisson
dauphin : intelligent, mer, sauter, nager, mammifère
serpent : ramper, venin, siffler, long, peau
araignée : toile, pattes, insecte, peur, mouche
papillon : ailes, chenille, voler, couleurs, filet
abeille : miel, piquer, fleur, ruche, jaune
escargot : lent, coquille, bave, jardin, salade
tortue : lente, carapace, lièvre, mer, vieille
grenouille : verte, sauter, étang, prince, cuisses
hibou : nuit, oiseau, yeux, forêt, sagesse
coq : matin, chanter, poule, ferme, France
vache : lait, ferme, herbe, meuh, taches
cochon : rose, boue, jambon, ferme, tirelire
mouton : laine, dormir, compter, blanc, berger
cheval : selle, galoper, monter, écurie, course
ours : miel, hiberner, brun, forêt, peluche
loup : hurler, lune, meute, chaperon, forêt
lion : roi, crinière, rugir, savane, félin
singe : banane, grimper, arbre, zoo, cousin
castor : barrage, dents, queue, bois, Canada
moufette : odeur, noir, blanc, puer, rayure
perroquet : répéter, parler, pirate, oiseau, couleurs
pieuvre : tentacules, huit, mer, encre, bras
licorne : corne, cheval, imaginaire, arc-en-ciel, magie
dragon : feu, voler, chevalier, écailles, légende
dinosaure : disparu, préhistoire, reptile, géant, fossile
pompier : feu, camion, rouge, échelle, éteindre
policier : voleur, arrêter, menottes, uniforme, voiture
dentiste : dents, carie, mal, bouche, fauteuil
médecin : malade, hôpital, soigner, docteur, blouse
boulanger : pain, four, farine, croissant, matin
coiffeur : cheveux, ciseaux, couper, salon, tête
facteur : lettre, courrier, vélo, boîte, timbre
magicien : lapin, chapeau, baguette, tour, disparaître
clown : cirque, nez, rire, rouge, maquillage
astronaute : espace, fusée, Lune, étoiles, combinaison
professeur : école, élève, tableau, enseigner, classe
juge : tribunal, avocat, marteau, coupable, robe
détective : enquête, loupe, crime, indices, Sherlock
pirate : bateau, trésor, perroquet, jambe de bois, drapeau
chevalier : armure, épée, château, cheval, Moyen Âge
roi : couronne, reine, trône, royaume, château
princesse : prince, robe, couronne, conte, château
sorcière : balai, potion, chapeau, chaudron, chat noir
vampire : sang, dents, nuit, ail, Dracula
fantôme : drap, peur, hanté, mort, bouh
zombie : mort, cerveau, marcher, mordre, film
extraterrestre : planète, soucoupe, vert, espace, vie
robot : machine, métal, humain, programmer, futur
espion : secret, agent, mission, gadget, caché
cuisinier : chef, repas, restaurant, toque, recette
bébé : couche, pleurer, naître, biberon, petit
jumeaux : deux, pareil, frère, naître, ressembler
voisin : à côté, maison, bruit, porte, rue
grand-mère : mère, vieille, famille, tricot, petits-enfants
père Noël : cadeaux, barbe, rouge, rennes, cheminée
parapluie : pluie, mouillé, ouvrir, tenir, tête
lunettes : yeux, voir, nez, soleil, verres
montre : heure, poignet, temps, aiguilles, bracelet
réveil : matin, sonner, dormir, heure, lit
miroir : reflet, regarder, visage, salle de bain, casser
clé : porte, serrure, ouvrir, voiture, perdre
ciseaux : couper, papier, lames, coiffeur, pierre
marteau : clou, taper, outil, bricoler, Thor
échelle : monter, barreaux, haut, toit, pompier
aspirateur : poussière, ménage, tapis, bruit, sol
balai : poussière, sorcière, ménage, manche, sol
oreiller : lit, tête, dormir, plumes, bataille
matelas : lit, dormir, ressorts, mou, chambre
savon : laver, mains, mousse, bulle, propre
brosse à dents : bouche, matin, dentifrice, laver, électrique
papier toilette : rouleau, salle de bain, fesses, blanc, essuyer
douche : eau, laver, chanter, bain, savon
réfrigérateur : froid, cuisine, manger, porte, congélateur
grille-pain : toast, tranche, chaud, cuisine, déjeuner
micro-ondes : chauffer, cuisine, rapide, plat, four
bougie : cire, flamme, gâteau, lumière, souffler
lampe : lumière, allumer, ampoule, table, génie
télécommande : télé, bouton, chaîne, piles, canapé
téléphone : appeler, écran, parler, sonner, cellulaire
ordinateur : clavier, écran, souris, internet, travail
mot de passe : secret, ordinateur, oublier, code, compte
selfie : photo, soi-même, téléphone, bras, perche
valise : voyage, vêtements, roulettes, aéroport, remplir
sac à dos : école, épaules, porter, randonnée, bretelles
tente : camping, dormir, piquets, forêt, toile
tirelire : cochon, argent, pièces, économiser, casser
poubelle : déchets, jeter, sac, recyclage, sentir
rideau : fenêtre, tissu, théâtre, fermer, douche
tapis : sol, volant, salon, pieds, Aladin
balançoire : parc, pousser, haut, cordes, enfant
toupie : tourner, jouet, étourdi, pointe, lancer
casse-tête : morceaux, image, pièces, assembler, patience
poupée : jouet, bébé, robe, plastique, vaudou
peluche : doux, ours, enfant, jouet, câlin
ballon : rond, football, jouer, gonfler, lancer
cerf-volant : vent, ficelle, ciel, voler, plage
trottinette : roues, pousser, pied, électrique, guidon
vélo : roues, pédales, casque, guidon, cycliste
voiture : conduire, roues, route, volant, essence
avion : voler, ailes, aéroport, pilote, ciel
train : rails, gare, wagon, billet, locomotive
métro : souterrain, station, ville, transport, wagon
autobus : arrêt, transport, chauffeur, école, passagers
bateau : mer, naviguer, voile, eau, capitaine
sous-marin : eau, périscope, profond, jaune, couler
fusée : espace, Lune, décoller, astronaute, planète
hélicoptère : voler, hélice, pilote, bruit, atterrir
montgolfière : air chaud, panier, voler, ballon, ciel
ambulance : hôpital, sirène, urgence, blessé, camion
embouteillage : voitures, attendre, route, klaxon, ville
feu rouge : arrêter, voiture, vert, couleur, circulation
soleil : jaune, chaud, ciel, briller, été
lune : nuit, ciel, pleine, astronaute, loup-garou
étoile : ciel, nuit, briller, filante, cinq
arc-en-ciel : couleurs, pluie, soleil, sept, ciel
neige : blanc, hiver, froid, flocon, ski
bonhomme de neige : carotte, hiver, blanc, boules, fondre
orage : tonnerre, éclair, pluie, foudre, bruit
tornade : vent, tourner, détruire, cyclone, Dorothée
volcan : lave, éruption, montagne, cratère, chaud
désert : sable, chaud, chameau, eau, sec
île : eau, entourée, déserte, palmier, mer
plage : sable, mer, serviette, vagues, été
montagne : haut, sommet, neige, grimper, ski
forêt : arbres, bois, animaux, verte, se perdre
cascade : eau, tomber, rivière, hauteur, Niagara
grotte : sombre, pierre, chauve-souris, préhistoire, trou
jardin : fleurs, plantes, arroser, gazon, maison
cactus : piquer, désert, plante, vert, épines
rose : fleur, rouge, amour, épines, Saint-Valentin
tournesol : jaune, fleur, graines, huile, champ
automne : feuilles, saison, septembre, orange, hiver
été : vacances, chaud, saison, soleil, juillet
banquise : glace, pôle, ours, froid, fondre
marée : mer, haute, basse, lune, plage
Paris : France, tour Eiffel, capitale, ville, Seine
tour Eiffel : Paris, fer, France, haute, monument
Égypte : pyramide, pharaon, Nil, momie, désert
Italie : pizza, Rome, botte, pâtes, Venise
Canada : érable, froid, Québec, feuille, États-Unis
New York : Amérique, Manhattan, gratte-ciel, statue, taxi
Japon : sushi, Tokyo, Asie, manga, samouraï
pôle Nord : froid, père Noël, glace, ours, boussole
musée : tableaux, art, visiter, exposition, Louvre
cinéma : film, écran, maïs soufflé, salle, acteur
théâtre : scène, acteurs, rideau, pièce, Molière
cirque : clown, chapiteau, acrobate, animaux, lion
zoo : animaux, cages, visiter, lion, enfants
parc d’attractions : manège, montagnes russes, foire, vertige, file
piscine : nager, eau, chlore, plonger, maillot
bibliothèque : livres, lire, silence, emprunter, étagère
école : élèves, professeur, apprendre, classe, récréation
hôpital : malade, médecin, infirmière, urgence, chambre
prison : barreaux, voleur, cellule, enfermé, évasion
château : roi, tour, pont-levis, chevalier, sable
igloo : glace, neige, maison, froid, inuit
ascenseur : monter, étage, bouton, descendre, immeuble
aéroport : avion, valise, voyage, décoller, douane
restaurant : manger, serveur, menu, addition, chef
supermarché : acheter, nourriture, panier, caisse, magasin
camping : tente, feu, forêt, dormir, vacances
football : ballon, but, pied, équipe, gardien
hockey : glace, rondelle, patins, bâton, Canada
tennis : raquette, balle, filet, court, Roland-Garros
golf : trou, balle, club, vert, bâton
basketball : panier, ballon, grand, dribbler, orange
natation : nager, piscine, eau, crawl, maillot
ski : neige, montagne, descendre, bâtons, hiver
surf : vague, planche, mer, Hawaï, équilibre
boxe : gants, frapper, ring, combat, poing
yoga : posture, tapis, respirer, détente, souplesse
judo : Japon, ceinture, tatami, kimono, combat
marathon : courir, kilomètres, long, quarante-deux, course
gymnastique : poutre, souple, roue, saut, barres
pétanque : boules, cochonnet, lancer, sud, France
quilles : boule, abat, allée, dix, lancer
échecs : roi, reine, damier, pion, mat
cache-cache : trouver, compter, jeu, enfants, se cacher
pêche : poisson, canne, hameçon, lac, ligne
tricot : laine, aiguilles, grand-mère, chandail, mailles
karaoké : chanter, micro, paroles, écran, chanson
guitare : cordes, musique, jouer, instrument, rock
piano : touches, noir, blanc, musique, instrument
batterie : tambour, baguettes, frapper, rythme, pile
violon : archet, cordes, musique, orchestre, instrument
danse : bouger, musique, ballet, pas, corps
opéra : chanter, voix, musique, scène, diva
disque : musique, vinyle, rond, tourner, écouter
chef d’orchestre : musique, baguette, musiciens, diriger, symphonie
anniversaire : gâteau, bougies, âge, cadeaux, fête
mariage : robe, bague, amour, église, oui
Noël : sapin, cadeaux, décembre, père, neige
Halloween : citrouille, bonbons, costume, octobre, peur
Pâques : œufs, lapin, chocolat, cloches, printemps
Saint-Valentin : amour, février, cœur, amoureux, chocolat
carnaval : costume, masque, défilé, Rio, fête
feu d’artifice : ciel, couleurs, exploser, fête, nuit
cadeau : emballer, offrir, anniversaire, Noël, ruban
sapin : Noël, vert, boules, arbre, aiguilles
citrouille : orange, Halloween, soupe, sculpter, carrosse
vacances : voyage, repos, été, école, travail
rêve : dormir, nuit, cauchemar, sommeil, imaginer
cauchemar : rêve, peur, nuit, dormir, monstre
ronfler : dormir, bruit, nez, nuit, bouche
éternuer : nez, atchoum, rhume, mouchoir, poussière
bâiller : fatigué, bouche, dormir, ouvrir, ennui
chatouille : rire, doigts, pieds, toucher, plume
bisou : lèvres, joue, embrasser, amour, bouche
câlin : bras, serrer, tendresse, embrasser, doux
secret : dire, garder, chuchoter, caché, personne
mensonge : vérité, faux, nez, Pinocchio, dire
blague : rire, drôle, raconter, humour, poisson
rhume : nez, mouchoir, malade, tousser, hiver
fièvre : chaud, malade, température, thermomètre, front
coup de soleil : rouge, peau, crème, plage, brûler
moustache : poils, lèvre, visage, barbe, raser
tatouage : peau, encre, aiguille, dessin, permanent
cheveux : tête, couper, longs, peigne, blonds
squelette : os, corps, mort, Halloween, crâne
ombre : soleil, noir, suivre, corps, lumière
argent : billets, acheter, banque, riche, pièces
loterie : gagner, numéros, billet, chance, millions
chance : trèfle, gagner, loterie, porte-bonheur, hasard
trésor : pirate, coffre, or, carte, caché
labyrinthe : perdu, sortie, chemin, murs, Minotaure
photo : appareil, image, sourire, prendre, album
journal : nouvelles, lire, papier, kiosque, quotidien
dictionnaire : mots, définition, livre, chercher, alphabet
lettre : écrire, enveloppe, facteur, alphabet, timbre
carte : pays, jouer, trésor, plan, route
examen : école, note, étudier, réussir, questions
devoirs : école, maison, soir, élève, professeur
récréation : école, cour, jouer, pause, cloche
gomme à mâcher : bulle, coller, bouche, menthe, mastiquer
bulle : savon, éclater, souffler, rond, BD
parachute : sauter, avion, tomber, toile, ouvrir
aimant : attirer, métal, pôle, réfrigérateur, fer
boussole : nord, direction, aiguille, perdu, orienter
`;

export const CARDS: Card[] = RAW.trim().split('\n').map((line) => {
  const [word, taboo] = line.split(' : ');
  return { word: word!, taboo: taboo!.split(', ') };
});
const BY_WORD = new Map(CARDS.map((c) => [c.word, c]));
export const cardOf = (word: string): Card => BY_WORD.get(word) ?? CARDS[0]!;
