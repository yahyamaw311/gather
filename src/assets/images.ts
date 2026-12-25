import type { ImageSource } from 'expo-image';

/**
 * Registre central des images fournies.
 *
 * `null` = l'illustration SVG intégrée est utilisée. Pour la remplacer : déposer le fichier dans
 * assets/images/ puis ajouter UNE ligne ici, par exemple
 *   'card.imposteur': require('../../assets/images/card-imposteur.webp'),
 * Les noms, dimensions et prompts de chaque image sont dans IMAGES_A_GENERER.md.
 */
export const IMAGE_SLOTS = [
  'hub.table',
  'card.imposteur', 'card.loup-garou', 'card.undercover', 'card.espion', 'card.front',
  'card.interdits', 'card.mimes', 'card.action-verite', 'card.jamais',
  'hero.imposteur', 'hero.loup-garou', 'hero.undercover', 'hero.espion', 'hero.front',
  'hero.interdits', 'hero.mimes', 'hero.action-verite', 'hero.jamais',
  'imposteur.masque', 'imposteur.corps',
  'loup.nuit', 'loup.jour',
  'loup.role.loup', 'loup.role.villageois', 'loup.role.voyante', 'loup.role.sorciere',
  'loup.role.chasseur', 'loup.role.cupidon', 'loup.role.petite-fille', 'loup.role.garde',
  'undercover.mallette', 'action-verite.bouteille',
  'espion.lieu.mer', 'espion.lieu.ville', 'espion.lieu.montagne', 'espion.lieu.transport', 'espion.lieu.culture',
  'espion.lieu.fete', 'espion.lieu.nature', 'espion.lieu.travail', 'espion.lieu.histoire', 'espion.lieu.ailleurs',
  'front.mascotte', 'interdits.heros', 'mimes.pierrot', 'jamais.toucan',
] as const;

export type ImageSlot = (typeof IMAGE_SLOTS)[number];

const none = Object.fromEntries(IMAGE_SLOTS.map((slot) => [slot, null])) as Record<ImageSlot, null>;

export const IMAGES: Record<ImageSlot, ImageSource | number | null> = {
  ...none,
  // Remplacements : une ligne par image fournie.
};

/** Vrai si une image est fournie : l'illustration de secours n'est alors pas dessinée dessous. */
export const hasImage = (slot: ImageSlot): boolean => (IMAGES[slot] ?? null) !== null;
