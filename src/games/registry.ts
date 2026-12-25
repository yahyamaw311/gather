import type { GameModule } from './types';
import { imposteur } from './imposteur';

/** Ordre d'affichage dans le hub. Ajouter un jeu : créer son dossier, puis ajouter une ligne ici. */
export const GAMES: readonly GameModule[] = [
  imposteur,
];

export function findGame(id: string | undefined): GameModule | undefined {
  return GAMES.find((g) => g.manifest.id === id);
}
