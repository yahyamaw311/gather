export interface Pair {
  a: string;
  b: string;
}

/** Une paire par ligne : deux mots proches, assez différents pour se trahir. */
const RAW = `
café | thé
beurre | margarine
croissant | brioche
pizza | tarte salée
sushi | tartare
miel | sirop d’érable
moutarde | mayonnaise
crêpe | gaufre
glace | sorbet
limonade | jus d’orange
soupe | ragoût
fromage | yogourt
chocolat chaud | cappuccino
cerise | framboise
citron | pamplemousse
banane | ananas
pomme | poire
melon | pastèque
carotte | navet
oignon | ail
riz | semoule
spaghettis | nouilles
hamburger | hot-dog
frites | croustilles
maïs soufflé | barbe à papa
gâteau d’anniversaire | bûche de Noël
biscuit | muffin
confiture | tartinade au chocolat
champagne | cidre
sel | sucre
poivre | piment
pique-nique | barbecue
cafétéria | restaurant
boulangerie | pâtisserie
fourchette | baguettes chinoises
assiette | bol
poêle | casserole
four | micro-ondes
réfrigérateur | congélateur
lave-vaisselle | machine à laver
chien | loup
chat | lynx
cheval | âne
vache | bison
mouton | chèvre
lapin | lièvre
souris | hamster
écureuil | tamia
ours polaire | panda
lion | tigre
girafe | autruche
éléphant | rhinocéros
crocodile | lézard
serpent | ver de terre
grenouille | crapaud
tortue | escargot
requin | dauphin
baleine | orque
pieuvre | méduse
crabe | homard
pingouin | mouette
aigle | hibou
canard | cygne
poule | dinde
perroquet | corbeau
abeille | guêpe
papillon | libellule
fourmi | araignée
coccinelle | scarabée
moustique | mouche
rose | tulipe
marguerite | tournesol
cactus | palmier
sapin | érable
champignon | trèfle
forêt | jungle
montagne | colline
rivière | canal
lac | piscine
mer | océan
plage | désert
île | presqu’île
volcan | geyser
grotte | tunnel
cascade | fontaine
neige | grêle
pluie | rosée
orage | tornade
arc-en-ciel | aurore boréale
brouillard | fumée
soleil | lune
étoile | planète
comète | météorite
automne | printemps
avion | hélicoptère
fusée | montgolfière
train | tramway
métro | autobus
vélo | trottinette
moto | motoneige
voiture | camion
taxi | ambulance
bateau à voile | canot
paquebot | sous-marin
patins à glace | skis
planche à roulettes | planche à neige
pont | viaduc
autoroute | piste cyclable
feu de circulation | passage piéton
aéroport | gare
hôtel | auberge de jeunesse
tente | cabane
château | palais
église | temple
musée | galerie d’art
bibliothèque | librairie
école | garderie
hôpital | clinique dentaire
pharmacie | parfumerie
banque | casino
cinéma | théâtre
cirque | fête foraine
zoo | aquarium
parc | cour de récréation
ferme | potager
phare | moulin à vent
gratte-ciel | tour de contrôle
ascenseur | escalier roulant
porte | fenêtre
clé | mot de passe
lit | hamac
canapé | fauteuil
chaise | tabouret
table | bureau
lampe | bougie
miroir | photographie
tapis | rideau
oreiller | couverture
horloge | sablier
réveil | alarme incendie
savon | shampoing
brosse à dents | peigne
serviette | mouchoir
balai | aspirateur
poubelle | bac de recyclage
marteau | tournevis
clou | vis
échelle | escabeau
corde | ficelle
ciseaux | couteau
colle | ruban adhésif
crayon | stylo
gomme | correcteur
cahier | journal intime
livre | magazine
dictionnaire | encyclopédie
bande dessinée | dessin animé
lettre | carte postale
timbre | autocollant
enveloppe | colis
ordinateur | tablette
téléphone | talkie-walkie
télévision | radio
appareil photo | caméra de surveillance
casque d’écoute | haut-parleur
batterie | tambour
guitare | violon
piano | accordéon
flûte | trompette
chorale | orchestre
opéra | comédie musicale
valse | tango
karaoké | concert
magicien | clown
acteur | cascadeur
chanteur | rappeur
peintre | sculpteur
photographe | journaliste
écrivain | scénariste
professeur | entraîneur
médecin | vétérinaire
infirmier | ambulancier
dentiste | coiffeur
pompier | policier
juge | arbitre
avocat | politicien
détective | espion
pirate | cow-boy
chevalier | samouraï
roi | empereur
princesse | fée
sorcière | voyante
fantôme | vampire
zombie | momie
dragon | dinosaure
licorne | sirène
robot | extraterrestre
lutin | nain de jardin
père Noël | fée des dents
Halloween | carnaval
mariage | anniversaire
fiançailles | premier rendez-vous
vacances | fin de semaine
voyage | déménagement
valise | sac à dos
passeport | permis de conduire
billet de train | billet de concert
portefeuille | tirelire
pièce de monnaie | jeton
bague | boucles d’oreilles
collier | bracelet
montre | chronomètre
lunettes | lentilles cornéennes
chapeau | casquette
tuque | capuche
écharpe | cravate
gants | mitaines
manteau | veste
chandail | t-shirt
jupe | robe
jean | pantalon de jogging
pyjama | robe de chambre
maillot de bain | combinaison de plongée
chaussettes | collants
bottes | sandales
talons hauts | ballerines
parapluie | parasol
football | rugby
hockey | patinage artistique
basketball | volleyball
tennis | badminton
golf | croquet
natation | plongeon
course à pied | randonnée
yoga | gymnastique
escalade | trampoline
boxe | karaté
pêche | chasse au trésor
échecs | jeu de dames
cartes à jouer | dominos
puzzle | mots croisés
cerf-volant | drone
ballon | bulle de savon
toupie | yoyo
poupée | marionnette
balançoire | toboggan
cache-cache | colin-maillard
feu d’artifice | feu de camp
rêve | souvenir
secret | mensonge
blague | devinette
rire | sourire
bisou | câlin
peur | surprise
sieste | grasse matinée
ronflement | bâillement
rhume | allergie
pansement | plâtre
tatouage | maquillage
barbe | moustache
perruque | frange
chocolatine | chausson aux pommes
poutine | raclette
caramel | guimauve
`;

export const PAIRS: Pair[] = RAW.trim().split('\n').map((line) => {
  const [a, b] = line.split('|').map((x) => x.trim());
  return { a: a!, b: b! };
});

export const pairId = (p: Pair): string => `${p.a}|${p.b}`;
