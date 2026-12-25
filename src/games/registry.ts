import type { GameModule } from './types';
import { imposteur } from './imposteur';
import { loupGarou } from './loup-garou';
import { undercover } from './undercover';
import { espion } from './espion';

/** Ordre d'affichage dans le hub. Ajouter un jeu : créer son dossier, puis ajouter une ligne ici. */
export const GAMES: readonly GameModule[] = [
  imposteur,
  loupGarou,
  undercover,
  espion,
];

export function findGame(id: string | undefined): GameModule | undefined {
  return GAMES.find((g) => g.manifest.id === id);
}
