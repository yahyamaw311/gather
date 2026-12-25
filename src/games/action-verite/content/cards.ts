import { LEVELS, levelsIn, type Level } from '@/core/cards/levels';

export type Kind = 'action' | 'verite';
export interface Card {
  id: string;
  text: string;
  kind: Kind;
  level: Level;
}

/** {autre} est remplacé par le prénom d'une autre personne au moment du tirage. */
const RAW: Record<Kind, Record<Level, string>> = {
  action: {
    famille: `
Imite un animal jusqu’à ce que quelqu’un le reconnaisse.
Tiens sur un pied pendant 30 secondes sans te tenir.
Raconte une blague. Si personne ne rit, racontes-en une autre.
Parle comme un robot jusqu’à ton prochain tour.
Fais le tour de la pièce en marchant comme un pingouin.
Chante « Joyeux anniversaire » à {autre}, même si ce n’est pas le jour.
Fais une grimace et garde-la pendant 20 secondes.
Dis l’alphabet à l’envers, le plus loin possible.
Danse sans musique pendant 20 secondes.
Fais un compliment sincère à chaque personne présente.
Imite {autre} avec gentillesse.
Dessine un chat les yeux fermés et montre le résultat.
Invente une poignée de main secrète avec {autre}.
Parle sans fermer la bouche jusqu’à ton prochain tour.
Mime le métier que tu voulais faire quand tu étais enfant.
Fais semblant de présenter la météo de demain.
Dis trois fois très vite : « Un chasseur sachant chasser sans son chien ».
Joue de la guitare imaginaire comme sur une grande scène.
Trouve un objet bleu, un rouge et un vert en moins de 30 secondes.
Fais rire {autre} en moins de 30 secondes, sans contact.
Raconte ta journée comme un conte de fées.
Imite le bruit de trois véhicules différents.
Marche à reculons jusqu’à la porte, puis reviens.
Fais une statue. Le groupe lui trouve un titre.
Chuchote tout ce que tu dis jusqu’à ton prochain tour.
Présente {autre} comme une grande vedette qui entre en scène.
Fais semblant de manger un citron très acide.
Compte jusqu’à dix dans une autre langue que le français.
Invente une chanson de quatre lignes sur ton plat préféré.
Joue à roche-papier-ciseaux contre {autre}, en deux manches gagnantes.
Fais dix sauts sur place en nommant dix fruits.
Imite un bébé qui goûte de la purée pour la première fois.
Parle avec un accent inventé jusqu’à ton prochain tour.
Mets un vêtement à l’envers et garde-le pendant deux tours.
Vends-nous un objet de la pièce comme à la télévision.
Fais le bruit de la pluie, puis de l’orage, avec tes mains.
Écris ton prénom dans les airs avec ton coude.
Donne un nouveau nom de super-héros à {autre} et explique son pouvoir.
Mime un film. Le groupe a 45 secondes pour le trouver.
Fais semblant de marcher sur un fil au-dessus du vide.
Raconte une histoire d’horreur… sur une chaussette.
Récite un texte appris à l’école, même s’il en manque des bouts.
Tiens un livre en équilibre sur ta tête pendant 20 secondes.
Fais la vague avec tout le groupe, trois fois de suite.
Remercie {autre} pour quelque chose de précis.
Commente ce que fait {autre} comme un match, pendant 30 secondes.
Imite quelqu’un qui cherche ses lunettes alors qu’elles sont sur son nez.
Fais deviner un dessin tracé avec ton doigt dans le dos de {autre}.
Lis une phrase au hasard dans un livre comme si c’était un secret d’État.
Applaudis avec les pieds pendant 10 secondes.
Fais ta meilleure imitation d’un vieux dessin animé.
Construis la plus haute tour possible avec ce qui se trouve sur la table, en 45 secondes.
Prends la pose pour une photo de magazine.
Dis bonjour de cinq façons différentes.
Fais semblant d’ouvrir le cadeau de tes rêves.`,
    amis: `
Lis à voix haute le dernier message que tu as envoyé, si tu es d’accord.
Laisse {autre} choisir ta prochaine photo de profil pendant une heure.
Fais une déclaration d’amitié théâtrale à {autre}.
Imite une personne célèbre. Le groupe doit la trouver.
Danse un slow avec un coussin pendant 30 secondes.
Raconte ta pire coupe de cheveux, avec les gestes.
Rappe pendant 20 secondes sur le thème du frigo.
Parle de toi à la troisième personne jusqu’à ton prochain tour.
Montre la dernière photo de ton téléphone, si tu es d’accord.
Fais une critique gastronomique de la dernière chose que tu as mangée.
Joue une scène de rupture avec une plante ou une chaise.
Échange un accessoire avec {autre} jusqu’à la fin de la partie.
Envoie un message gentil à une personne que tu n’as pas vue depuis longtemps.
Refais l’entrée en scène de ton artiste préféré.
Donne ton meilleur conseil de vie d’une voix très grave.
Laisse le groupe te coiffer pour les deux prochains tours.
Fais semblant d’être au téléphone avec quelqu’un de très bavard pendant 30 secondes.
Défile comme sur un podium jusqu’au bout de la pièce.
Fais un discours de victoire pour un prix totalement inutile.
Chante le refrain que tu as dans la tête en ce moment.
Imite {autre} quand le réveil sonne.
Tiens la planche pendant 20 secondes, ou passe sans explication.
Fais une publicité pour {autre}, en trois arguments.
Mime ta dernière soirée sans dire un mot.
Joue les quinze prochaines secondes au ralenti.
Invente le slogan de campagne de {autre}.
Raconte ton dernier rêve comme une bande-annonce de film.
Montre ton pas de danse le plus gênant et enseigne-le au groupe.
Fais deviner une chanson en la fredonnant.
Parle comme un personnage de film historique jusqu’à ton prochain tour.
Laisse {autre} écrire un mot de son choix sur ta main.
Fais semblant de passer un entretien d’embauche pour devenir pirate.
Prends un selfie avec tout le groupe, tout le monde avec une grimace.
Décris {autre} avec trois emojis, en les mimant.
Fais une imitation de professeur. Le groupe vote pour la note.
Improvise un poème de quatre vers sur la soirée.
Reste sans parler jusqu’à ton prochain tour. Les gestes sont permis.
Raconte un souvenir commun avec {autre}, en version héroïque.
Fais cinq pompes ou cinq squats, au choix.
Fais une fausse interview de {autre} : trois questions, pas une de plus.
Joue le générique de ta série préférée avec la bouche.
Ouvre la galerie de ton téléphone et raconte l’histoire d’une vieille photo.
Trouve un point commun surprenant avec {autre} en une minute.
Fais un câlin à qui le veut bien, ou une révérence.
Rejoue la scène la plus drôle de vos dernières vacances.
Lance un cri de ralliement que tout le groupe doit reprendre.
Porte un toast très sérieux, avec un verre d’eau, à une chose ridicule.
Donne à chaque personne un rôle dans un film de braquage.
Imite le bruit de ton téléphone, de ton réveil et de ta porte.
Laisse {autre} te donner un surnom valable toute la soirée.
Raconte une anecdote. Le groupe doit dire si elle est vraie.
Fais semblant de découvrir un téléphone pour la première fois.
Apprends au groupe un mot rare et utilise-le trois fois ce soir.
Fais une minute d’humour sur un objet choisi par {autre}.
Imite la démarche de trois personnes du groupe.`,
    audacieux: `
Regarde {autre} dans les yeux pendant 30 secondes sans rire.
Laisse le groupe poser une question à laquelle tu réponds par oui ou par non.
Fais une déclaration d’amour enflammée à un objet de la pièce.
Envoie un cœur au troisième contact de ta liste, si tu l’oses.
Laisse {autre} rédiger un message que tu enverras, si tu es d’accord avec le texte.
Danse comme si personne ne regardait, pendant 45 secondes.
Montre au groupe la chanson la plus gênante de ta bibliothèque et chante-la.
Avoue une petite rancune ridicule et pardonne-la en public.
Fais ta plus belle phrase de séduction à une chaise.
Appelle quelqu’un de proche juste pour lui dire une chose gentille.
Lis ta dernière recherche sur Internet, si tu es d’accord.
Imite ta façon de réagir quand la personne qui te plaît t’écrit.
Improvise une chanson d’amour pour {autre}, version comique.
Raconte ton pire rendez-vous en jouant les deux rôles.
Laisse le groupe choisir ta pose pour une photo souvenir.
Dis à chaque personne ce que tu lui envies.
Fais un compliment à {autre} que tu n’as jamais osé lui faire.
Rejoue ta plus grosse gêne en public, au ralenti.
Donne ton téléphone à {autre} pendant une minute, écran verrouillé, sans rien dire.
Raconte ton premier coup de cœur comme un reportage animalier.
Fais une demande en mariage théâtrale avec un anneau imaginaire.
Révèle l’appli sur laquelle tu passes le plus de temps, chiffres à l’appui.
Danse avec {autre} pendant 20 secondes, si vous êtes d’accord.
Chante un refrain debout, la main sur le cœur.
Lis le dernier message que tu regrettes d’avoir envoyé, si tu es d’accord.
Prends l’accent le plus charmeur possible pour lire une liste de courses.
Laisse {autre} te poser trois questions rapides. Réponds sans réfléchir.
Fais un discours de mariage pour deux personnes du groupe qui ne sont pas en couple.
Fais semblant de pleurer pendant 20 secondes, comme au cinéma.
Imite la personne du groupe que {autre} te désigne en secret.
Envoie une photo de tes chaussures à quelqu’un, sans aucune explication.
Dis une vérité et un mensonge sur toi. Le groupe doit les démêler.
Fais défiler ta galerie. {autre} dit stop. Raconte cette photo, si tu es d’accord.
Prends le micro : trente secondes de confidences sur ta semaine.
Écris le début d’un message à ton premier amour, sans l’envoyer.
Joue une scène de jalousie avec {autre} à propos d’une pizza.
Fais voter le groupe : quel est ton plus grand talent caché ?
Avoue en chantant une chose que tu n’as jamais dite à ce groupe.
Garde la main sur l’épaule de {autre} jusqu’à son prochain tour, avec son accord.
Fais ta meilleure entrée de star au restaurant, lunettes comprises.
Laisse le groupe inventer une rumeur sur toi, et confirme-la avec panache.
Lis une annonce banale comme une scène très romantique.
Fais une imitation de toi quand tu as un coup de cœur.
Présente tes excuses, même en retard, à une personne ici.
Laisse {autre} choisir une chanson. Tu en danses le refrain.
Décris ta soirée idéale en 30 secondes, sans rien cacher.
Dis tout haut ce que tu penses très bas de la dernière tendance à la mode.
Donne un surnom affectueux à chacun et utilise-le pendant deux tours.
Mime ta pire technique de drague.
Fais une promesse au groupe pour le mois prochain, et tiens-la.
Change ton fond d’écran pour une photo prise maintenant par {autre}, jusqu’à demain.
Fais ta plus belle voix de radio pour lire l’horoscope de {autre}, inventé.
Joue ta réaction si tu gagnais dix millions, puis si tu perdais le billet.
Révèle ton talent le plus inutile et fais-en la démonstration.
Propose un défi au groupe entier. Tu commences.`,
  },
  verite: {
    famille: `
Quel est ton plus beau souvenir de vacances ?
De quoi avais-tu peur quand tu étais petit·e ?
Quel super-pouvoir choisirais-tu, et pour quoi faire en premier ?
Quel est le plat que tu ne veux plus jamais goûter ?
Quelle est ta plus grande fierté cette année ?
Si tu pouvais être un animal pendant un jour, lequel serait-ce ?
Quelle bêtise d’enfance n’as-tu jamais avouée ?
Quel métier ne voudrais-tu jamais faire ?
Quelle chanson connais-tu par cœur sans l’avoir voulu ?
Qui te fait le plus rire ici ?
Quel est ton livre ou ton film préféré, et pourquoi ?
Quelle règle de la maison voudrais-tu changer ?
Quel est le meilleur cadeau que tu as reçu ?
Quel est le cadeau le plus étrange que tu as reçu ?
Que ferais-tu en premier avec un million ?
Quelle qualité admires-tu chez {autre} ?
Quel est ton moment préféré de la journée ?
Quelle matière aimais-tu le moins à l’école ?
As-tu déjà fait semblant d’être malade ? Raconte.
Quel personnage de fiction inviterais-tu à souper ?
Quel est ton plus vieux souvenir ?
Quelle invention changerait ta vie ?
Dans quel pays aimerais-tu vivre un an ?
Quelle est la chose la plus courageuse que tu as faite ?
Quel mot as-tu longtemps mal prononcé ?
À quel âge as-tu cessé de croire au père Noël… ou y crois-tu encore ?
Quelle est ta collation préférée quand personne ne regarde ?
Quel est l’objet le plus vieux que tu gardes précieusement ?
Quel conseil donnerais-tu à toi, enfant ?
Quelle habitude de {autre} te fait sourire ?
Quel talent aimerais-tu avoir demain matin ?
As-tu déjà parlé à un animal comme à une personne ? Que lui disais-tu ?
Quel est ton jeu préféré depuis toujours ?
Quelle saison te ressemble le plus ?
Quel est le pire repas que tu as cuisiné ?
Quelle tradition familiale préfères-tu ?
De quoi rêves-tu souvent la nuit ?
Quel objet sauverais-tu en premier d’une inondation ?
Quel est ton surnom le plus drôle, et d’où vient-il ?
Quelle question aimerais-tu poser à un extraterrestre ?
Quel jour de ta vie aimerais-tu revivre ?
Es-tu plutôt du matin ou du soir ? Donne une preuve.
Qu’est-ce qui te met de bonne humeur à coup sûr ?
Quelle corvée fais-tu semblant d’oublier ?
Quel son ne supportes-tu pas ?
Quelle est la chose la plus drôle que {autre} a faite devant toi ?
As-tu déjà eu un fou rire au mauvais moment ? Où ?
Quel est le plus long moment que tu as passé sans écran ?
Quel endroit te calme le plus ?
Si on tournait un film sur ta vie, quel en serait le titre ?
Quel aliment pourrais-tu manger tous les jours ?
As-tu déjà cassé quelque chose sans le dire ? Quoi ?
Quelle est la chose que tu perds le plus souvent ?
Pour quoi aimerais-tu qu’on te remercie plus souvent ?
Quel grand rêve veux-tu réaliser ?`,
    amis: `
Quelle a été ta première impression de {autre} ?
Quel est le mensonge le plus inutile que tu as raconté ?
Quel message as-tu envoyé à la mauvaise personne ?
Quelle est la chose la plus chère que tu as regretté d’acheter ?
Qui appellerais-tu à trois heures du matin en cas de problème ?
Quelle mode as-tu suivie et regrettes-tu aujourd’hui ?
Quel est ton plus grand défaut selon tes proches ?
Quel secret facile as-tu eu du mal à garder ?
Quelle excuse inventes-tu le plus souvent pour annuler ?
Quel est ton plaisir coupable à la télévision ?
Quelle a été ta plus grosse gêne au travail ou à l’école ?
Avec qui ici partirais-tu sur une île déserte, et pourquoi ?
Quelle habitude bizarre as-tu quand tu es seul·e ?
Quel est le dernier mensonge que tu as dit ?
Quelle chose fais-tu semblant d’aimer ?
Quelle a été ta pire erreur de jugement sur quelqu’un ?
Quelle est la chose la plus ridicule qui t’a fait pleurer ?
De quoi es-tu le plus jaloux ou jalouse chez {autre} ?
Quel conseil as-tu ignoré, à tort ?
Combien de temps peux-tu passer sans regarder ton téléphone, vraiment ?
Quelle est ta pire habitude en voiture ou dans les transports ?
Quel compliment t’a le plus marqué ?
As-tu déjà espionné une conversation ? Qu’as-tu appris ?
Qu’est-ce que tu ne prêteras jamais, même à {autre} ?
Quelle chanson mets-tu quand ça ne va pas ?
Quelle dispute ridicule as-tu gagnée ?
Quelle dispute ridicule as-tu perdue ?
Quel projet as-tu abandonné trop vite ?
Quel est le plus gros retard de ta vie ?
Qui, dans ce groupe, survivrait le mieux dans la forêt ? Et le moins bien ?
Quel mot de passe de ta vie d’avant peux-tu enfin révéler ?
Qu’as-tu déjà cherché sur Internet à propos de quelqu’un ici ?
Quelle est la dernière chose qui t’a fait honte pour quelqu’un d’autre ?
Quel est ton pire souvenir de fête ?
As-tu déjà fait semblant de connaître quelqu’un ? Que s’est-il passé ?
Quelle règle enfreins-tu régulièrement ?
Quel cadeau as-tu offert à quelqu’un d’autre après l’avoir reçu ?
Quelle qualité de {autre} aimerais-tu voler ?
Quelle est ta théorie la plus farfelue ?
À quoi penses-tu quand tu n’arrives pas à dormir ?
Quel moment as-tu passé avec {autre} et ne veux-tu pas oublier ?
As-tu déjà ri d’une blague que tu n’avais pas comprise ? Laquelle ?
Quelle est la pire photo de toi qui existe, et où est-elle ?
Quel est le plus gros risque que tu as pris ?
Que changerais-tu dans ta journée d’hier ?
Quel sujet peut te faire parler pendant une heure ?
De qui ici aimerais-tu lire les pensées, et pourquoi ?
Quel est ton pire achat en ligne ?
Quelle chose de ton adolescence te fait encore rire ?
As-tu déjà quitté une soirée sans dire au revoir ? Pourquoi ?
Quelle vérité as-tu mis longtemps à accepter ?
Quelle personne du groupe as-tu mis du temps à cerner ?
Quel compliment n’oses-tu pas faire ?
Quelle est la chose la plus étrange que tu as mangée ?
Pour quelle raison pourrais-tu tout quitter demain ?`,
    audacieux: `
Quel a été ton plus gros coup de cœur secret ?
As-tu déjà eu un faible pour un ami ou une amie sans le dire ?
Quelle est la chose la plus folle que tu as faite par amour ?
Quel est ton pire souvenir de premier rendez-vous ?
Qu’est-ce qui te séduit en premier chez quelqu’un ?
Quel message d’amour regrettes-tu d’avoir envoyé ?
As-tu déjà fouillé dans un téléphone qui n’était pas le tien ?
Quel secret de ce groupe connais-tu, sans dire lequel ? Donne un indice.
Quelle a été ta plus grande déception amoureuse ?
Qui as-tu le plus de mal à pardonner ?
Quel est le plus gros mensonge que tu as dit à tes parents ?
Quelle opinion n’oses-tu jamais dire en public ?
As-tu déjà regretté une amitié ? Pourquoi ?
Quel est ton plus grand regret, petit ou grand ?
Qu’est-ce qui te rend vraiment jaloux ou jalouse ?
Quel trait de caractère te fait fuir ?
As-tu déjà relancé quelqu’un qui ne te répondait pas ? Combien de fois ?
Quelle idée fausse les gens ont-ils de toi ?
Quelle est la chose que tu caches le mieux ?
Quand as-tu pleuré pour la dernière fois ?
Quelle est ta plus grande insécurité ?
Quel est le plus long silence que tu as gardé après une dispute ?
As-tu déjà fait semblant d’avoir des sentiments ?
Quel baiser as-tu trouvé le plus raté ?
Quelle est la décision qui a le plus changé ta vie ?
Quel compliment de {autre} aimerais-tu entendre ?
As-tu déjà brisé une promesse importante ? Laquelle ?
De quoi as-tu le plus peur dans une relation ?
Quel comportement as-tu eu et ne referais-tu jamais ?
Quelle est la chose la plus égoïste que tu as faite ?
À qui dois-tu encore des excuses ?
As-tu déjà vérifié le profil d’une ancienne relation ? Quand, la dernière fois ?
Quelle personne t’a le plus changé ?
Que ferais-tu si tu n’avais peur de rien pendant 24 heures ?
Quelle vérité voudrais-tu dire à {autre} ce soir ?
As-tu déjà menti sur ton âge, ton travail ou tes goûts pour plaire ?
Quel moment de ta vie effacerais-tu, si c’était possible ?
Quelle est la pire chose que tu as dite sous le coup de la colère ?
Quel est ton plus grand secret de séduction ?
Dans ce groupe, à qui confierais-tu ton plus lourd secret ?
As-tu déjà annulé un rendez-vous pour en accepter un meilleur ?
Quelle critique t’a fait le plus de mal ?
Quel rêve n’oses-tu dire à personne ?
As-tu déjà aimé deux personnes en même temps ?
Quelle est la limite que tu ne franchiras jamais ?
Quel est le dernier mensonge que tu as dit à une personne de ce groupe ?
Quelle question espères-tu qu’on ne te pose pas ce soir ?
As-tu déjà gardé un objet d’une ancienne relation ? Lequel ?
Qu’est-ce que tu ne supportes pas chez toi ?
Quelle est ta définition de la trahison ?
Quel moment t’a donné le plus honte devant une personne qui te plaisait ?
As-tu déjà joué un rôle pour entrer dans un groupe ?
Qu’aimerais-tu qu’on dise de toi dans vingt ans ?
Quelle est la chose la plus romantique qu’on a faite pour toi ?
Quel choix as-tu laissé quelqu’un d’autre faire à ta place ?`,
  },
};

export const CARDS: Card[] = (['action', 'verite'] as const).flatMap((kind) => LEVELS.flatMap((level) =>
  RAW[kind][level].trim().split('\n').map((text, i) => ({ id: `${kind[0]}${level[0]}${LEVELS.indexOf(level)}${i}`, text: text.trim(), kind, level }))));

export const poolFor = (kind: Kind, level: Level): Card[] => CARDS.filter((c) => c.kind === kind && levelsIn(level).includes(c.level));
