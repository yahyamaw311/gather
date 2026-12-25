import type { GameModule } from './types';
import { imposteur } from './imposteur';
import { loupGarou } from './loup-garou';
import { undercover } from './undercover';
import { espion } from './espion';
import { front } from './front';
import { interdits } from './interdits';
import { mimes } from './mimes';
import { actionVerite } from './action-verite';
import { jamais } from './jamais';

/** Ordre d'affichage dans le hub. Ajouter un jeu : créer son dossier, puis ajouter une ligne ici. */
export const GAMES: readonly GameModule[] = [
  imposteur,
  loupGarou,
  undercover,
  espion,
  front,
  interdits,
  mimes,
  actionVerite,
  jamais,
];

export function findGame(id: string | undefined): GameModule | undefined {
  return GAMES.find((g) => g.manifest.id === id);
}
