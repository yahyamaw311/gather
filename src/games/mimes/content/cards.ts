export type Kind = 'personnage' | 'action' | 'animal' | 'objet' | 'scene';
export interface Card {
  text: string;
  kind: Kind;
}

/** Des cartes qui se décrivent, se résument en un mot et se miment. */
const RAW: Record<Kind, string> = {
  personnage: `
un pirate; une ballerine; un cow-boy; une reine; un vampire; un robot; un facteur; une sirène; un détective; une dompteuse de lions
un moine; un super-héros; une sorcière; un astronaute; un chef d’orchestre; une archéologue; un ninja; un clown triste; une momie; un bébé
un arbitre; une hôtesse de l’air; un magicien; un bûcheron; une patineuse artistique; un chauffeur de taxi; un chevalier; une diva; un zombie; un peintre
un sculpteur; une apicultrice; un garde du corps; un pêcheur; une mariée; un parachutiste; un boxeur; une institutrice; un voleur de bijoux; un plombier
un extraterrestre; une gymnaste; un cuisinier pressé; un génie sorti d’une lampe; une voyante; un homme préhistorique; un sumo; une infirmière; un guide touristique; un épouvantail
un DJ; une couturière; un matador; une jongleuse; un agent secret; un ventriloque; une surfeuse; un maître-nageur; un juge; une marionnettiste
un hypnotiseur; un funambule; une photographe; un coiffeur bavard; un somnambule; une statue vivante; un pharaon; un samouraï; un livreur de pizza; un mime`,
  action: `
changer une ampoule; promener un chien trop fort; faire une crêpe; se brosser les dents; monter une tente; passer l’aspirateur; chercher ses clés; repasser une chemise; tondre la pelouse; changer une couche
arroser les plantes; enfiler un pantalon trop serré; se maquiller; se raser; laver une voiture; traire une vache; planter un clou; scier une planche; peindre un plafond; pousser une voiture en panne
ouvrir un bocal récalcitrant; éplucher un oignon; couper du bois; ramer; faire du vélo; sauter à la corde; faire la vaisselle; tricoter; pétrir du pain; dérouler un sac de couchage
construire un bonhomme de neige; pelleter la neige; lancer une boule de neige; mettre des verres de contact; envoyer un message; prendre un égoportrait; jouer du violon; jouer de la batterie; diriger un avion au sol; applaudir debout
souffler des bougies; déballer un cadeau; attraper un moustique; marcher sur un Lego; glisser sur une peau de banane; éternuer; bâiller; ronfler; rater une marche; avoir le hoquet
marcher contre le vent; porter une armoire; ouvrir un parapluie qui se retourne; monter à cheval; faire du ski; plonger; nager le crawl; faire du surf; tirer à l’arc; jouer aux quilles
jongler; danser la valse; danser le tango; faire du ski nautique; escalader une montagne; faire un tour de magie; cueillir des pommes; boire un café brûlant; manger des spaghettis; manger un piment
prendre une douche froide; se peser; courir après l’autobus; attendre l’ascenseur; plier un drap; faire son lit; peler une clémentine; saluer la foule; signer des autographes; chanter sous la douche
écraser un raisin avec les pieds; composer un numéro; battre des œufs; lire une carte routière; faire un nœud de cravate; mettre un bébé au lit; lancer un frisbee; marcher sur la Lune; tirer à la corde; dompter un aspirateur`,
  animal: `
un chat qui fait sa toilette; un chien qui se gratte; une poule qui pond; un coq qui chante; un gorille fâché; un kangourou; un pingouin; un éléphant qui s’arrose; une girafe qui broute; un serpent
un crabe; une autruche; un flamant rose; une tortue pressée; un castor; un écureuil prévoyant; un hibou; un paon; un caméléon; un ours qui hiberne
une grenouille qui saute; un taureau; un cheval au galop; un lapin; un requin; une pieuvre; une araignée qui tisse; une abeille; un papillon; une chenille
un escargot; un moustique; un perroquet; un paresseux; un lion qui rugit; un cochon dans la boue; un singe; un canard; un hérisson; un dauphin
un homard; un poisson rouge; une chauve-souris; un phoque qui applaudit; un loup qui hurle; un dromadaire; une vache qui rumine; un raton laveur; un dindon; un ver de terre`,
  objet: `
une machine à laver; un grille-pain; un réveille-matin; un parapluie; un essuie-glace; une horloge à coucou; une toupie; un feu d’artifice; une fontaine; un distributeur de billets
un sablier; un tire-bouchon; une balançoire; un trampoline; une boule à neige; un ventilateur; un casse-noix; une planche à repasser; un cerf-volant; une boîte à musique
une machine à maïs soufflé; un ascenseur; une porte tournante; un escalier roulant; un hamac; une brouette; un marteau-piqueur; un aspirateur; un miroir; une lampe de poche
un ballon qui se dégonfle; un yo-yo; une cocotte-minute; un métronome; une guirlande lumineuse; un ressort; un lit à eau; une fermeture éclair; un photocopieur; un chewing-gum
une catapulte; une fusée; un sous-marin; un hélicoptère; un tapis volant; des menottes; des échasses; des patins à roulettes; un masque de plongée; une montgolfière`,
  scene: `
un rendez-vous chez le dentiste; une demande en mariage; un premier baiser; un orage en camping; un pique-nique envahi de fourmis; une panne d’électricité; un tour de montagnes russes; un embouteillage; une chasse au trésor; un feu de camp
un match de tennis; un combat de boxe; un défilé de mode; une course en sac; un concert de rock; une séance de yoga; un entretien d’embauche; un examen surprise; une visite au musée; un film d’horreur
un duel de cow-boys; une évasion de prison; un tremblement de terre; une tempête en mer; un naufrage; une photo de famille; une bataille d’oreillers; un marathon; un cours de conduite; un coup de soleil
une fouille à l’aéroport; un atterrissage difficile; un gâteau raté; une allergie au pollen; un mal de dos; une nuit blanche; une chute de vélo; un cadeau décevant; une surprise d’anniversaire; une dispute de voisins
un but en prolongation; une remise de prix; un appel au secours; un accouchement; une plongée avec des requins; un restaurant trop chic; un karaoké; un braquage de banque; une bataille de tartes à la crème; un spectacle de marionnettes
une rencontre du troisième type; une file d’attente interminable; un voyage dans le temps; une partie d’échecs; un sauna; une piqûre de guêpe; une fuite d’eau; une valise trop pleine; un ascenseur bloqué; une toile d’araignée dans la figure`,
};

export const CARDS: Card[] = (Object.keys(RAW) as Kind[]).flatMap((kind) => RAW[kind].trim().split(/[;\n]/).map((t) => ({ text: t.trim(), kind })));
const BY_TEXT = new Map(CARDS.map((c) => [c.text, c]));
export const cardOf = (text: string): Card => BY_TEXT.get(text) ?? CARDS[0]!;
