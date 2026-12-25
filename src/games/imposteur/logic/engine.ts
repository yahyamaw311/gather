import { sameWord } from '@/core/guess';
import type { Player } from '@/core/players/types';
import { int, sample, type Rng } from '@/core/random';
import type { GameEngine } from '@/core/session/session';
import { tally } from '@/core/vote';

export type HintMode = 'aucun' | 'categorie' | 'indice';
export type VoteMode = 'secret' | 'leve';
/** `unique` : un seul vote décide. `elimination` : on continue jusqu'à la parité. */
export type EndMode = 'unique' | 'elimination';

export interface Options {
  impostors: number;
  hint: HintMode;
  clueRounds: number;
  debateSeconds: number;
  voteMode: VoteMode;
  endMode: EndMode;
  /** Catégories retenues ; vide = toutes. */
  categories: string[];
}

export const DEFAULT_OPTIONS: Options = {
  impostors: 1, hint: 'categorie', clueRounds: 2, debateSeconds: 120, voteMode: 'secret', endMode: 'elimination', categories: [],
};

export interface Secret {
  word: string;
  hint: string;
  category: string;
}

export type Phase = 'distribution' | 'indices' | 'debat' | 'vote' | 'depouillement' | 'identite' | 'devine' | 'reponse' | 'fin';

export type Winner = 'innocents' | 'imposteurs';

export interface State {
  phase: Phase;
  options: Options;
  players: Player[];
  impostors: string[];
  secret: Secret;
  out: string[];
  /** Joueur qui regarde son mot, vote ou donne un indice. */
  turn: number;
  order: string[];
  clueRound: number;
  /** Numéro de manche, à partir de 1. */
  round: number;
  remaining: number;
  votes: Record<string, string | null>;
  /** Candidats du second tour après une égalité. */
  runoff: string[] | null;
  accused: string | null;
  guess: { text: string; right: boolean } | null;
  winner: Winner | null;
  reason: 'demasque' | 'mot' | 'parite' | 'erreur' | 'indecis' | null;
}

export type Action =
  | { t: 'vu' }
  | { t: 'indice' }
  | { t: 'tick' }
  | { t: 'temps'; seconds: number }
  | { t: 'finDebat' }
  | { t: 'vote'; target: string | null }
  | { t: 'mainLevee'; target: string | null }
  | { t: 'suite' }
  | { t: 'devine'; text: string }
  | { t: 'accepte' };

/** Les innocents doivent toujours être plus nombreux que les imposteurs. */
export function maxImpostors(players: number): number {
  return Math.max(1, Math.min(4, Math.floor((players - 1) / 2)));
}

export function createGame(players: readonly Player[], options: Options, secret: Secret, rng: Rng): State {
  if (players.length < 3) throw new Error('Il faut au moins 3 joueurs');
  const ids = players.map((p) => p.id);
  const count = Math.max(1, Math.min(options.impostors, maxImpostors(players.length)));
  return {
    phase: 'distribution',
    options: { ...options, impostors: count },
    players: [...players],
    impostors: sample(rng, ids, count),
    secret,
    out: [],
    turn: 0,
    order: startOrder(ids, rng),
    clueRound: 1,
    round: 1,
    remaining: options.debateSeconds,
    votes: {},
    runoff: null,
    accused: null,
    guess: null,
    winner: null,
    reason: null,
  };
}

/** L'ordre de table est gardé ; seul le premier à parler est tiré au sort. */
function startOrder(ids: readonly string[], rng: Rng): string[] {
  const start = int(rng, 0, ids.length - 1);
  return [...ids.slice(start), ...ids.slice(0, start)];
}

export const alive = (s: State): string[] => s.players.map((p) => p.id).filter((id) => !s.out.includes(id));
export const isImpostor = (s: State, id: string): boolean => s.impostors.includes(id);

export function speakers(s: State): string[] {
  return s.order.filter((id) => !s.out.includes(id));
}

/** Personnes pour qui l'on peut voter. */
export function candidates(s: State, voter?: string): string[] {
  return (s.runoff ?? alive(s)).filter((id) => id !== voter);
}

export function currentPlayer(s: State): string | null {
  if (s.phase === 'distribution') return s.players[s.turn]?.id ?? null;
  if (s.phase === 'indices') return speakers(s)[s.turn] ?? null;
  if (s.phase === 'vote' && s.options.voteMode === 'secret') return alive(s)[s.turn] ?? null;
  return null;
}

function finish(s: State, winner: Winner, reason: State['reason']): State {
  return { ...s, phase: 'fin', winner, reason };
}

function openVote(s: State): State {
  return { ...s, phase: 'vote', turn: 0, votes: {}, accused: null };
}

function nextRound(s: State): State {
  const first = speakers(s)[0]!;
  const i = s.order.indexOf(first);
  return {
    ...s, phase: 'indices', turn: 0, clueRound: 1, round: s.round + 1, remaining: s.options.debateSeconds,
    votes: {}, runoff: null, accused: null, guess: null,
    order: [...s.order.slice(i + 1), ...s.order.slice(0, i + 1)],
  };
}

/** Une ou plusieurs personnes en tête : accusation, second tour, ou aucune décision. */
function decide(s: State, leaders: readonly string[]): State {
  if (leaders.length === 1) return { ...s, phase: 'depouillement', accused: leaders[0]! };
  return { ...s, phase: 'depouillement', accused: null };
}

function afterCount(s: State): State {
  if (s.accused) return { ...s, phase: 'identite', out: [...s.out, s.accused] };
  if (s.runoff === null) {
    const { leaders } = tally(s.votes);
    const tied = leaders.length >= 2 ? leaders : alive(s);
    return openVote({ ...s, runoff: tied });
  }
  // Deux égalités de suite : personne ne sort.
  if (s.options.endMode === 'unique') return finish(s, 'imposteurs', 'indecis');
  return nextRound(s);
}

function afterElimination(s: State): State {
  const left = alive(s);
  const wolves = left.filter((id) => isImpostor(s, id)).length;
  if (s.accused && isImpostor(s, s.accused)) {
    if (s.options.endMode === 'unique' || wolves === 0) return finish(s, 'innocents', 'demasque');
  } else if (s.options.endMode === 'unique') return finish(s, 'imposteurs', 'erreur');
  if (wolves >= left.length - wolves) return finish(s, 'imposteurs', 'parite');
  return nextRound(s);
}

export function reduce(s: State, a: Action): State {
  switch (a.t) {
    case 'vu': {
      if (s.phase !== 'distribution') return s;
      return s.turn + 1 < s.players.length ? { ...s, turn: s.turn + 1 } : { ...s, phase: 'indices', turn: 0 };
    }
    case 'indice': {
      if (s.phase !== 'indices') return s;
      if (s.turn + 1 < speakers(s).length) return { ...s, turn: s.turn + 1 };
      if (s.clueRound < s.options.clueRounds) return { ...s, turn: 0, clueRound: s.clueRound + 1 };
      return { ...s, phase: 'debat', turn: 0, remaining: s.options.debateSeconds };
    }
    case 'tick': {
      if (s.phase !== 'debat') return s;
      return s.remaining > 1 ? { ...s, remaining: s.remaining - 1 } : openVote({ ...s, remaining: 0 });
    }
    case 'temps':
      return s.phase === 'debat' ? { ...s, remaining: Math.max(5, s.remaining + a.seconds) } : s;
    case 'finDebat':
      return s.phase === 'debat' ? openVote(s) : s;
    case 'vote': {
      if (s.phase !== 'vote' || s.options.voteMode !== 'secret') return s;
      const voter = currentPlayer(s);
      if (!voter) return s;
      if (a.target !== null && !candidates(s, voter).includes(a.target)) return s;
      const votes = { ...s.votes, [voter]: a.target };
      if (s.turn + 1 < alive(s).length) return { ...s, votes, turn: s.turn + 1 };
      return decide({ ...s, votes }, tally(votes).leaders);
    }
    case 'mainLevee': {
      if (s.phase !== 'vote' || s.options.voteMode !== 'leve') return s;
      if (a.target !== null && !candidates(s).includes(a.target)) return s;
      return decide(s, a.target === null ? [] : [a.target]);
    }
    case 'suite': {
      if (s.phase === 'depouillement') return afterCount(s);
      if (s.phase === 'identite') {
        return s.accused && isImpostor(s, s.accused) ? { ...s, phase: 'devine' } : afterElimination(s);
      }
      if (s.phase === 'reponse') {
        return s.guess?.right ? finish(s, 'imposteurs', 'mot') : afterElimination(s);
      }
      return s;
    }
    case 'devine':
      return s.phase === 'devine'
        ? { ...s, phase: 'reponse', guess: { text: a.text.trim(), right: sameWord(a.text, s.secret.word) } }
        : s;
    case 'accepte':
      return s.phase === 'reponse' && s.guess && !s.guess.right ? { ...s, guess: { ...s.guess, right: true } } : s;
  }
}

export const engine: GameEngine<State, Action> = {
  id: 'imposteur',
  version: 1,
  reduce,
  isFinished: (s) => s.phase === 'fin',
};
