/** Niveaux communs à « Action ou vérité » et « Je n'ai jamais ». */
export const LEVELS = ['famille', 'amis', 'audacieux'] as const;
export type Level = (typeof LEVELS)[number];

/** Chaque niveau reprend aussi les cartes du niveau juste en dessous, pour varier le ton. */
export function levelsIn(level: Level): readonly Level[] {
  return level === 'famille' ? ['famille'] : level === 'amis' ? ['famille', 'amis'] : ['amis', 'audacieux'];
}
