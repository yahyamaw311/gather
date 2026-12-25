import type { Player } from '@/core/players/types';
import type { GameEngine } from '@/core/session/session';
import type { Category } from '../content/words';

export type Phase = 'pret' | 'decompte' | 'jeu' | 'bilan' | 'fin';
export type Result = 'trouve' | 'passe';

export interface Options {
  seconds: number;
  /** Nombre de passages par personne. */
  rounds: number;
  /** Vide : toutes les catégories. */
  categories: Category[];
}
export const DEFAULT_OPTIONS: Options = { seconds: 60, rounds: 1, categories: [] };

export interface CardResult {
  word: string;
  result: Result | null;
}
export interface State {
  phase: Phase;
  options: Options;
  players: Player[];
  /** Numéro du passage, de 0 à joueurs × manches − 1. */
  turn: number;
  words: string[];
  index: number;
  cards: CardResult[];
  remaining: number;
  scores: Record<string, number>;
}
export type Action =
  | { t: 'go'; words: string[] }
  | { t: 'partez' }
  | { t: 'tick' }
  | { t: 'carte'; result: Result }
  | { t: 'cache' }
  | { t: 'corrige'; i: number }
  | { t: 'suite' };

export function createGame(players: readonly Player[], options: Options): State {
  if (players.length < 2) throw new Error('Il faut au moins 2 joueurs');
  return { phase: 'pret', options, players: [...players], turn: 0, words: [], index: 0, cards: [], remaining: options.seconds, scores: Object.fromEntries(players.map((p) => [p.id, 0])) };
}
export const guesser = (s: State): Player => s.players[s.turn % s.players.length]!;
export const round = (s: State): number => Math.floor(s.turn / s.players.length) + 1;
export const totalTurns = (s: State): number => s.players.length * s.options.rounds;
export const currentWord = (s: State): string | null => (s.phase === 'jeu' ? s.words[s.index] ?? null : null);
export const found = (s: State): number => s.cards.filter((c) => c.result === 'trouve').length;

function stop(s: State): State {
  // Le mot en cours quand le temps s'arrête reste au récapitulatif, sans réponse.
  const last = s.words[s.index];
  return { ...s, phase: 'bilan', remaining: 0, cards: last === undefined ? s.cards : [...s.cards, { word: last, result: null }] };
}

export function reduce(s: State, a: Action): State {
  switch (a.t) {
    case 'go':
      return s.phase === 'pret' && a.words.length > 0 ? { ...s, phase: 'decompte', words: a.words, index: 0, cards: [], remaining: s.options.seconds } : s;
    case 'partez':
      return s.phase === 'decompte' ? { ...s, phase: 'jeu' } : s;
    case 'tick':
      if (s.phase !== 'jeu') return s;
      return s.remaining > 1 ? { ...s, remaining: s.remaining - 1 } : stop(s);
    case 'carte': {
      const word = currentWord(s);
      if (word === null) return s;
      const next = { ...s, index: s.index + 1, cards: [...s.cards, { word, result: a.result }] };
      return next.index < s.words.length ? next : stop(next);
    }
    case 'cache':
      // Interruption : le mot affiché a pu être vu, on le remplace sans le compter.
      return s.phase === 'jeu' && s.index + 1 < s.words.length ? { ...s, index: s.index + 1 } : s;
    case 'corrige': {
      const card = s.cards[a.i];
      if (s.phase !== 'bilan' || !card) return s;
      return { ...s, cards: s.cards.map((c, i) => (i === a.i ? { ...c, result: c.result === 'trouve' ? 'passe' : 'trouve' } : c)) };
    }
    case 'suite': {
      if (s.phase !== 'bilan') return s;
      const id = guesser(s).id;
      const scores = { ...s.scores, [id]: (s.scores[id] ?? 0) + found(s) };
      const turn = s.turn + 1;
      return { ...s, scores, turn, phase: turn < totalTurns(s) ? 'pret' : 'fin', words: [], index: 0, cards: [], remaining: s.options.seconds };
    }
  }
}

export function ranking(s: State): { id: string; score: number; rank: number }[] {
  const sorted = s.players.map(({ id }) => ({ id, score: s.scores[id] ?? 0 })).sort((x, y) => y.score - x.score);
  return sorted.map((e) => ({ ...e, rank: 1 + sorted.filter((x) => x.score > e.score).length }));
}
export const engine: GameEngine<State, Action> = { id: 'front', version: 1, reduce, isFinished: (s) => s.phase === 'fin' };
