import type { ImageSlot } from '@/assets/images';
import type { RoleId } from '../logic/roles';

export interface RoleText {
  name: string;
  /** Avec article, pour les phrases : « la Voyante ». */
  the: string;
  camp: 'village' | 'loups';
  /** Lu en secret sur la carte. */
  power: string;
  /** Une ligne, pour les règles. */
  short: string;
  slot: ImageSlot;
}

export const ROLES: Record<RoleId, RoleText> = {
  loup: {
    name: 'Loup-garou', the: 'un Loup-garou', camp: 'loups', slot: 'loup.role.loup',
    power: 'Chaque nuit, choisis une proie avec ta meute. Le jour, joue l’innocent.',
    short: 'La nuit, la meute choisit une proie.',
  },
  villageois: {
    name: 'Villageois', the: 'un Villageois', camp: 'village', slot: 'loup.role.villageois',
    power: 'Aucun pouvoir, mais ta voix compte. Observe, écoute, démasque les loups.',
    short: 'Pas de pouvoir, mais une voix au vote.',
  },
  voyante: {
    name: 'Voyante', the: 'la Voyante', camp: 'village', slot: 'loup.role.voyante',
    power: 'Chaque nuit, découvre la carte d’une personne. Aide le village sans te trahir.',
    short: 'Chaque nuit, voit la carte d’une personne.',
  },
  sorciere: {
    name: 'Sorcière', the: 'la Sorcière', camp: 'village', slot: 'loup.role.sorciere',
    power: 'Deux potions, une seule fois chacune : l’une sauve la proie des loups, l’autre élimine.',
    short: 'Une potion qui sauve, une potion qui élimine.',
  },
  chasseur: {
    name: 'Chasseur', the: 'le Chasseur', camp: 'village', slot: 'loup.role.chasseur',
    power: 'Si on t’élimine, de nuit ou de jour, tu emportes aussitôt la personne de ton choix.',
    short: 'S’il tombe, il emporte quelqu’un.',
  },
  cupidon: {
    name: 'Cupidon', the: 'Cupidon', camp: 'village', slot: 'loup.role.cupidon',
    power: 'Au début, lie deux amoureux. Si l’un tombe, l’autre meurt de chagrin.',
    short: 'Au début, lie le destin de deux amoureux.',
  },
  'petite-fille': {
    name: 'Petite Fille', the: 'la Petite Fille', camp: 'village', slot: 'loup.role.petite-fille',
    power: 'Quand les loups se réveillent, tu peux entrouvrir les yeux. Ne te fais pas surprendre !',
    short: 'Peut épier les loups, à ses risques.',
  },
  garde: {
    name: 'Garde', the: 'le Garde', camp: 'village', slot: 'loup.role.garde',
    power: 'Chaque nuit, protège quelqu’un des loups, même toi. Jamais la même personne deux nuits de suite.',
    short: 'Protège quelqu’un des loups chaque nuit.',
  },
};
