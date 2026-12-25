import type { Player } from '@/core/players/types';
import type { GameEngine } from '@/core/session/session';
import { leaders, teamsReady, type Teams } from '@/core/teams';

export type Phase = 'pret' | 'jeu' | 'bilan' | 'fin';
export type Result = 'trouve' | 'passe' | 'buzz';

export interface Options {
  seconds: number;
  passes: number;
  /** Chaque équipe joue une fois par manche. */
  rounds: number;
}
export const DEFAULT_OPTIONS: Options = { seconds: 60, passes: 3, rounds: 3 };

export interface CardResult {
  word: string;
  result: Result | null;
}
export interface State {
  phase: Phase;
  options: Options;
  players: Player[];
  teams: Teams;
  turn: number;
  words: string[];
  index: number;
  cards: CardResult[];
  remaining: number;
  passesLeft: number;
  scores: number[];
  /** Manches ajoutées pour départager les équipes en tête. */
  extra: number;
}
export type Action =
  | { t: 'go'; words: string[] }
  | { t: 'tick' }
  | { t: 'carte'; result: Result }
  | { t: 'corrige'; i: number }
  | { t: 'suite' }
  | { t: 'prolonge' };

export function createGame(players: readonly Player[], teams: Teams, options: Options): State {
  if (!teamsReady(teams)) throw new Error('Il faut au moins deux équipes de deux');
  return {
    phase: 'pret', options, players: [...players], teams: teams.map((t) => [...t]), turn: 0, words: [], index: 0, cards: [],
    remaining: options.seconds, passesLeft: options.passes, scores: teams.map(() => 0), extra: 0,
  };
}

export const teamIndex = (s: State): number => s.turn % s.teams.length;
export const roundOf = (s: State): number => Math.floor(s.turn / s.teams.length) + 1;
export const totalRounds = (s: State): number => s.options.rounds + s.extra;
/** La personne qui fait deviner change à chaque passage de son équipe. */
export function speaker(s: State): string {
  const team = s.teams[teamIndex(s)]!;
  return team[(roundOf(s) - 1) % team.length]!;
}
/** L'arbitre vient de l'équipe suivante et change aussi à chaque manche. */
export const judgeTeam = (s: State): number => (teamIndex(s) + 1) % s.teams.length;
export function judge(s: State): string {
  const team = s.teams[judgeTeam(s)]!;
  // Décalé d'un rang : l'arbitre n'est pas la personne qui fera deviner juste après.
  return team[roundOf(s) % team.length]!;
}
export const currentWord = (s: State): string | null => (s.phase === 'jeu' ? s.words[s.index] ?? null : null);
export const count = (s: State, r: Result): number => s.cards.filter((c) => c.result === r).length;

function stop(s: State): State {
  const last = s.words[s.index];
  return { ...s, phase: 'bilan', remaining: 0, cards: last === undefined ? s.cards : [...s.cards, { word: last, result: null }] };
}

export function reduce(s: State, a: Action): State {
  switch (a.t) {
    case 'go':
      return s.phase === 'pret' && a.words.length > 0
        ? { ...s, phase: 'jeu', words: a.words, index: 0, cards: [], remaining: s.options.seconds, passesLeft: s.options.passes }
        : s;
    case 'tick':
      if (s.phase !== 'jeu') return s;
      return s.remaining > 1 ? { ...s, remaining: s.remaining - 1 } : stop(s);
    case 'carte': {
      const word = currentWord(s);
      if (word === null || (a.result === 'passe' && s.passesLeft <= 0)) return s;
      const next = { ...s, index: s.index + 1, passesLeft: s.passesLeft - (a.result === 'passe' ? 1 : 0), cards: [...s.cards, { word, result: a.result }] };
      return next.index < s.words.length ? next : stop(next);
    }
    case 'corrige': {
      if (s.phase !== 'bilan' || !s.cards[a.i]) return s;
      const cycle: Record<string, Result> = { trouve: 'buzz', buzz: 'passe', passe: 'trouve', null: 'trouve' };
      return { ...s, cards: s.cards.map((c, i) => (i === a.i ? { ...c, result: cycle[String(c.result)]! } : c)) };
    }
    case 'suite': {
      if (s.phase !== 'bilan') return s;
      const scores = [...s.scores];
      scores[teamIndex(s)]! += count(s, 'trouve');
      scores[judgeTeam(s)]! += count(s, 'buzz');
      const turn = s.turn + 1;
      const over = turn >= totalRounds(s) * s.teams.length;
      return { ...s, scores, turn, phase: over ? 'fin' : 'pret', words: [], index: 0, cards: [], remaining: s.options.seconds, passesLeft: s.options.passes };
    }
    case 'prolonge':
      return s.phase === 'fin' && leaders(s.scores).length > 1 ? { ...s, phase: 'pret', extra: s.extra + 1 } : s;
  }
}
export const engine: GameEngine<State, Action> = { id: 'interdits', version: 1, reduce, isFinished: (s) => s.phase === 'fin' };
