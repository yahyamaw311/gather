import { AVATAR_IDS, PLAYER_COLORS, type Player } from '@/core/players/types';

const NAMES = ['Alice', 'Bruno', 'Chloé', 'David', 'Emma', 'Farid', 'Gaëlle', 'Hugo', 'Inès', 'Jules', 'Karim', 'Léa', 'Malik', 'Nora', 'Omar', 'Pia'];

/** Joueurs factices pour les tests. */
export function makePlayers(n: number): Player[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `j${i + 1}`,
    name: NAMES[i % NAMES.length]! + (i >= NAMES.length ? i : ''),
    avatar: AVATAR_IDS[i % AVATAR_IDS.length]!,
    color: PLAYER_COLORS[i % PLAYER_COLORS.length]!,
  }));
}
