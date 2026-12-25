import type { GameManifest, Mood } from '@/games/types';

export interface HubFilter {
  query: string;
  /** Nombre de joueurs présents, ou null pour tout montrer. */
  players: number | null;
  mood: Mood | null;
  favoritesOnly: boolean;
}

export const NO_FILTER: HubFilter = { query: '', players: null, mood: null, favoritesOnly: false };

/** Minuscules, sans accents ni ponctuation : « verite » trouve « Vérité ». */
export function fold(text: string): string {
  return text
    .toLocaleLowerCase('fr')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function matches(game: GameManifest, filter: HubFilter, favorites: readonly string[]): boolean {
  if (filter.favoritesOnly && !favorites.includes(game.id)) return false;
  if (filter.mood && !game.moods.includes(filter.mood)) return false;
  if (filter.players !== null && (filter.players < game.players.min || filter.players > game.players.max)) return false;
  const query = fold(filter.query);
  if (!query) return true;
  const haystack = fold([game.name, game.kind, game.tagline, ...game.keywords].join(' '));
  return query.split(' ').every((word) => haystack.includes(word));
}
