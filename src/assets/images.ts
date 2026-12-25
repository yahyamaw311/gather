import { ART_STYLES, IMAGES_PAR_STYLE, type ArtStyle } from './images-par-style';

/**
 * Emplacements d'images de l'app. Les fichiers sont branchés dans images-par-style.ts : une ligne par
 * emplacement et par style. Un emplacement sans fichier garde l'illustration SVG dessinée dans le code.
 * Les noms, dimensions et prompts sont dans IMAGES_A_GENERER.md.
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

/** Image d'un emplacement dans un style, ou null pour garder l'illustration du code. */
export const imageFor = (slot: ImageSlot, style: ArtStyle): number | null => IMAGES_PAR_STYLE[style][slot] ?? null;

/** Vrai si l'emplacement a ses images : l'illustration de secours n'est alors pas dessinée dessous. */
export const hasImage = (slot: ImageSlot): boolean => ART_STYLES.every((style) => imageFor(slot, style) !== null);
