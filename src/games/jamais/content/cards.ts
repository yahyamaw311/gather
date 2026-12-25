import { LEVELS, levelsIn, type Level } from '@/core/cards/levels';

export interface Card {
  id: string;
  text: string;
  level: Level;
}

/** Suite de « Je n'ai jamais… ». */
const RAW: Record<Level, string> = {
  famille: `
mangé un dessert avant le repas
fait semblant de dormir
oublié l’anniversaire de quelqu’un
parlé à mon animal comme à une personne
mis mes chaussures à l’envers
chanté sous la douche
raté une marche devant tout le monde
renversé un verre sur la table
construit une cabane
dormi sous une tente
vu une étoile filante
perdu une chaussette pour toujours
mis du sel à la place du sucre
fait un gâteau immangeable
mangé la dernière part sans demander
caché des légumes dans ma serviette
gagné un concours
pleuré devant un dessin animé
eu un fou rire en classe
peur du noir
cru au père Noël après dix ans
essayé de rester debout toute la nuit
collectionné des objets bizarres
fait un bonhomme de neige plus grand que moi
attrapé un poisson
reçu une piqûre de guêpe
marché dans un pot de peinture, une flaque ou pire
porté deux chaussettes différentes sans le remarquer
inventé un ami imaginaire
appelé un professeur « maman » ou « papa »
fait tomber mon téléphone dans l’eau
sauté dans une flaque exprès
raconté une blague que personne n’a comprise
lu un livre en une seule journée
gardé une dent de lait
planté un arbre
nourri un animal de la ferme
mangé quelque chose tombé par terre
fait un spectacle devant ma famille
perdu à un jeu et boudé
triché à un jeu de société
donné un prénom à un objet
cherché mes lunettes alors que je les portais
oublié mon parapluie un jour de pluie
cueilli une fleur dans le jardin du voisin
lancé une boule de neige sur la mauvaise personne
fait une bataille d’oreillers
eu un hoquet de plus d’une heure
voulu devenir astronaute
dormi avec une peluche après dix ans
sonné à une porte avant de m’enfuir
fait semblant de lire
mis mon chandail à l’envers toute une journée
appris un tour de magie
eu peur d’un clown
regardé sous le lit avant de dormir
mangé de la neige
traversé une rivière à pied
écrit une lettre à une célébrité
reçu un cadeau que je possédais déjà
oublié ce que j’allais dire en pleine phrase
marché pieds nus dans l’herbe sous la pluie
eu un aliment coincé dans les dents toute la journée
appuyé sur tous les boutons d’un ascenseur
fait un vœu en soufflant sur une fleur de pissenlit
gagné contre un adulte aux échecs ou aux dames
chatouillé quelqu’un jusqu’aux larmes
oublié un nom deux secondes après l’avoir entendu
pris le mauvais autobus
vu un arc-en-ciel double
monté à cheval
fait griller des guimauves
lancé un cerf-volant
mangé une fourmi, même sans le vouloir
eu une bosse à cause d’une porte vitrée
essayé de parler à un perroquet
renversé le sapin de Noël
découvert mes cadeaux à l’avance
demandé une histoire de plus avant de dormir
crié de peur devant une araignée
porté le chandail de quelqu’un d’autre sans permission
raté une photo de classe
compté les moutons pour de vrai
mis trop de savon dans une machine
suivi un canard
inventé une langue secrète
cassé une fenêtre avec un ballon`,
  amis: `
envoyé un message à la mauvaise personne
fait semblant d’avoir vu un film
inventé une excuse pour ne pas sortir
raté un train ou un avion
oublié le prénom de quelqu’un en pleine conversation
ri d’une blague que je n’avais pas comprise
dormi au cinéma
fait semblant d’être au téléphone
perdu mes clés le jour où il ne fallait pas
porté le même vêtement trois jours de suite
mangé le repas de quelqu’un dans le frigo commun
regardé une saison entière en une journée
chanté au karaoké devant des inconnus
quitté une fête sans dire au revoir
menti sur mon curriculum vitæ
parlé dans mon sommeil
pleuré au travail ou à l’école
pris un selfie en cachette dans un lieu très sérieux
cherché mon propre nom sur Internet
fait la fête un soir d’examen ou de réunion
acheté un vêtement sans jamais le porter
offert un cadeau que j’avais reçu
abandonné un abonnement au gymnase
eu une amende de stationnement
conduit dans la mauvaise direction pendant plus d’une demi-heure
claqué la porte avec les clés à l’intérieur
fait semblant de ne pas voir quelqu’un dans la rue
salué quelqu’un qui saluait une autre personne
répondu « toi aussi » au mauvais moment
eu une panne d’essence
dormi dans un aéroport
fait de l’auto-stop
nagé la nuit
campé sans vérifier la météo
suivi une recette et tout raté quand même
brûlé une casserole
mis le feu à quelque chose sans le vouloir
vécu une panne d’ascenseur de l’intérieur
cassé un objet chez un ami sans rien dire
lu un message par-dessus l’épaule de quelqu’un
fouillé un profil jusqu’à des photos très anciennes
aimé par erreur une vieille photo
effacé un message avant qu’on le lise
fait semblant de travailler
envoyé un courriel sans la pièce jointe
parlé en mal d’un appareil encore allumé en visioconférence
assisté à une réunion en pyjama
prétendu être en route alors que j’étais encore au lit
changé de trottoir pour éviter quelqu’un
gardé un livre emprunté
oublié de rembourser un ami
gagné de l’argent à un jeu
vendu un cadeau
teint mes cheveux et regretté tout de suite
coupé mes propres cheveux
porté un costume ridicule en public
dansé en solo au milieu d’une piste
fait un discours sans l’avoir préparé
rencontré une célébrité
participé à une émission ou à une vidéo devenue populaire
essayé un sport extrême
dormi plus de quatorze heures
passé une nuit blanche pour finir un travail
raté un rendez-vous important parce que je dormais
fait semblant d’aimer un plat
mangé quelque chose sans savoir ce que c’était
renvoyé un plat au restaurant
quitté un magasin parce que tout était trop cher
eu une vraie conversation avec moi-même à voix haute
gagné une dispute en ayant tort
pris des notes que je n’ai jamais relues
voyagé sans réservation
perdu mes bagages
mal traduit une phrase en voyage
fait une allergie au pire moment
porté des lunettes de soleil à l’intérieur
ri pendant un moment très sérieux
fait croire que mon téléphone n’avait plus de batterie
lu les conditions d’utilisation jusqu’au bout
espionné mes voisins par la fenêtre
eu un surnom que je détestais
oublié où j’avais garé la voiture
trébuché en voulant avoir l’air cool
crié sur un ordinateur
demandé mon chemin et pris l’autre direction
adopté un animal sur un coup de tête`,
  audacieux: `
eu un coup de cœur pour l’ami d’un ami
écrit un message d’amour sans l’envoyer
embrassé quelqu’un dès le premier rendez-vous
reçu un râteau devant témoins
eu un faible pour une personne de ce groupe
fait semblant d’être en couple
menti sur mon âge
recontacté une ancienne relation
vérifié le téléphone de quelqu’un
quitté un rendez-vous plus tôt que prévu
inventé une urgence pour fuir un rendez-vous
utilisé une appli de rencontre
eu deux rendez-vous dans la même journée
craqué pour une personne rencontrée en voyage
dit « je t’aime » sans le penser
attendu des heures devant mon téléphone
écrit un poème pour quelqu’un
pleuré à cause d’une chanson d’amour
gardé un objet d’une ancienne relation
oublié un premier rendez-vous
embrassé quelqu’un par défi
eu un coup de foudre
caché une relation à mes amis
caché une relation à ma famille
présenté la mauvaise personne à mes parents
rompu par message
reçu une rupture par message
fait une déclaration en public
suivi quelqu’un sur les réseaux juste pour qu’il me remarque
demandé à un ami d’enquêter sur quelqu’un
confondu le prénom de deux personnes qui me plaisaient
dit le mauvais prénom au pire moment
traversé une ville pour voir quelqu’un cinq minutes
changé de look pour plaire
fait semblant d’aimer un groupe de musique pour plaire
menti à mon meilleur ami
révélé un secret qu’on m’avait confié
regretté un message envoyé la nuit
effacé toutes les photos d’une personne
fait une crise de jalousie pour rien
ressenti de la jalousie envers une personne ici
lu le journal intime de quelqu’un
tenu un journal intime que personne ne doit lire
séché un cours ou une réunion pour voir quelqu’un
fait le mur
menti à mes parents sur l’endroit où je dormais
reçu une punition devant toute la classe
passé la nuit à parler avec quelqu’un
rêvé de quelqu’un ici
aimé deux personnes en même temps
eu une relation à distance
pris une grande décision sur un coup de tête
démissionné sans plan
tout plaqué pour un voyage
dansé avec un inconnu
donné un faux numéro
donné un faux prénom
chanté une sérénade
fait une blague qui a très mal tourné
regretté un tatouage ou un piercing
voulu un tatouage au prénom de quelqu’un
eu honte d’une ancienne photo publiée
parlé de quelqu’un qui entrait justement dans la pièce
dit du mal de quelqu’un qui était juste derrière
fait semblant de pardonner
gardé une rancune plus d’un an
présenté des excuses sans les penser
manipulé un vote ou un tirage au sort
joué la maladie pour qu’on s’occupe de moi
nagé avec tous mes vêtements
pris un bain de minuit
dormi à la belle étoile avec quelqu’un qui me plaisait
flirté pour obtenir un service
ressenti de l’attirance pour une personne que je n’aimais pas
reçu une lettre d’amour anonyme
envoyé une lettre d’amour anonyme
fait semblant de ne pas avoir reçu un message
bloqué quelqu’un, puis débloqué
cherché l’horoscope de quelqu’un qui me plaisait
imaginé mon mariage avec une personne à peine rencontrée
eu un rendez-vous catastrophique que je raconte encore
gardé une amitié avec une ancienne relation
regretté d’avoir dit non
regretté d’avoir dit oui
avoué mes sentiments en premier
eu un secret que personne ici ne connaît`,
};

export const CARDS: Card[] = LEVELS.flatMap((level, l) => RAW[level].trim().split('\n').map((text, i) => ({ id: `j${l}-${i}`, text: text.trim(), level })));
export const poolFor = (level: Level): Card[] => CARDS.filter((c) => levelsIn(level).includes(c.level));
