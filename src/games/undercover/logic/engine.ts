import { sameWord } from '@/core/guess';
import type { Player } from '@/core/players/types';
import { int, shuffle, type Rng } from '@/core/random';
import type { GameEngine } from '@/core/session/session';
import { tally } from '@/core/vote';

/** agent : mot commun. taupe : mot voisin, sans le savoir. blanc : aucun mot. */
export type Role = 'agent' | 'taupe' | 'blanc';
export type VoteMode = 'secret' | 'leve';
export type Winner = 'agents' | 'intrus' | 'blanc';
export type Phase = 'distribution' | 'indices' | 'debat' | 'vote' | 'depouillement' | 'verdict' | 'devine' | 'reponse' | 'bilan' | 'fin';

export interface Options {
  taupes: number;
  blanc: boolean;
  debateSeconds: number;
  voteMode: VoteMode;
}
export const DEFAULT_OPTIONS: Options = { taupes: 1, blanc: true, debateSeconds: 120, voteMode: 'secret' };

export interface State {
  phase: Phase;
  options: Options;
  players: Player[];
  roles: Record<string, Role>;
  words: { agent: string; taupe: string };
  out: string[];
  order: string[];
  turn: number;
  round: number;
  remaining: number;
  votes: Record<string, string | null>;
  runoff: string[] | null;
  leaders: string[];
  accused: string | null;
  guess: { text: string; right: boolean } | null;
  winner: Winner | null;
  /** Points de la mission qui vient de finir. */
  gains: Record<string, number>;
  scores: Record<string, number>;
  mission: number;
}

export type Action =
  | { t: 'vu' }
  | { t: 'indice' }
  | { t: 'tick' }
  | { t: 'temps'; seconds: number }
  | { t: 'finDebat' }
  | { t: 'vote'; target: string | null }
  | { t: 'mainLevee'; targets: string[] }
  | { t: 'suite' }
  | { t: 'devine'; text: string }
  | { t: 'accepte' }
  | { t: 'clore' };

export const POINTS = { agent: 2, taupe: 5, blancSurvit: 5, blancDevine: 6 } as const;

/** Les intrus doivent rester minoritaires au départ. */
export function maxIntruders(players: number): number {
  return Math.max(1, Math.floor((players - 1) / 2));
}
export const blankAllowed = (players: number): boolean => maxIntruders(players) >= 2;

/** Options ramenées à ce que la taille du groupe permet. */
export function fitOptions(o: Options, players: number): Options {
  const max = maxIntruders(players);
  const blanc = o.blanc && blankAllowed(players);
  return { ...o, blanc, taupes: Math.max(1, Math.min(o.taupes, max - (blanc ? 1 : 0))) };
}

export function createGame(players: readonly Player[], options: Options, pair: { a: string; b: string }, rng: Rng, before?: Pick<State, 'scores' | 'mission'>): State {
  if (players.length < 4) throw new Error('Il faut au moins 4 joueurs');
  const o = fitOptions(options, players.length);
  const ids = players.map((p) => p.id);
  const mixed = shuffle(rng, ids);
  const roles: Record<string, Role> = {};
  mixed.forEach((id, i) => { roles[id] = i < o.taupes ? 'taupe' : i === o.taupes && o.blanc ? 'blanc' : 'agent'; });
  const words = rng() < 0.5 ? { agent: pair.a, taupe: pair.b } : { agent: pair.b, taupe: pair.a };
  return {
    phase: 'distribution', options: o, players: [...players], roles, words, out: [],
    order: speakingOrder(ids, roles, rng), turn: 0, round: 1, remaining: o.debateSeconds,
    votes: {}, runoff: null, leaders: [], accused: null, guess: null, winner: null, gains: {},
    scores: before ? { ...before.scores } : Object.fromEntries(ids.map((id) => [id, 0])),
    mission: (before?.mission ?? 0) + 1,
  };
}

/** Ordre de table, départ au hasard, mais jamais par la personne sans mot. */
function speakingOrder(ids: readonly string[], roles: Record<string, Role>, rng: Rng): string[] {
  const starts = ids.map((_, i) => i).filter((i) => roles[ids[i]!] !== 'blanc');
  const s = starts[int(rng, 0, starts.length - 1)]!;
  return [...ids.slice(s), ...ids.slice(0, s)];
}

export const alive = (s: State): string[] => s.players.map((p) => p.id).filter((id) => !s.out.includes(id));
export const speakers = (s: State): string[] => s.order.filter((id) => !s.out.includes(id));
export const wordOf = (s: State, id: string): string | null => {
  const r = s.roles[id];
  return r === 'agent' ? s.words.agent : r === 'taupe' ? s.words.taupe : null;
};
export const candidates = (s: State, voter?: string): string[] => (s.runoff ?? alive(s)).filter((id) => id !== voter);

export function currentPlayer(s: State): string | null {
  if (s.phase === 'distribution') return s.players[s.turn]?.id ?? null;
  if (s.phase === 'indices') return speakers(s)[s.turn] ?? null;
  if (s.phase === 'vote' && s.options.voteMode === 'secret') return alive(s)[s.turn] ?? null;
  return null;
}

/** Intrus tous démasqués : les agents gagnent. Un seul agent encore là : les intrus gagnent. */
export function outcome(s: State): Winner | null {
  const left = alive(s);
  const agents = left.filter((id) => s.roles[id] === 'agent').length;
  if (agents === left.length) return 'agents';
  return agents <= 1 ? 'intrus' : null;
}

export function gainsFor(s: State, winner: Winner): Record<string, number> {
  return Object.fromEntries(s.players.map(({ id }) => {
    const r = s.roles[id]!;
    if (winner === 'agents') return [id, r === 'agent' ? POINTS.agent : 0];
    if (winner === 'blanc') return [id, r === 'blanc' ? POINTS.blancDevine : 0];
    // Victoire des intrus : seuls ceux qui ont survécu marquent.
    if (s.out.includes(id) || r === 'agent') return [id, 0];
    return [id, r === 'taupe' ? POINTS.taupe : POINTS.blancSurvit];
  }));
}

function finish(s: State, winner: Winner): State {
  const gains = gainsFor(s, winner);
  const scores = Object.fromEntries(s.players.map(({ id }) => [id, (s.scores[id] ?? 0) + gains[id]!]));
  return { ...s, phase: 'bilan', winner, gains, scores };
}

const openVote = (s: State, runoff: string[] | null): State => ({ ...s, phase: 'vote', turn: 0, votes: {}, runoff, leaders: [], accused: null });

function nextRound(s: State): State {
  return { ...s, phase: 'indices', turn: 0, round: s.round + 1, remaining: s.options.debateSeconds, votes: {}, runoff: null, leaders: [], accused: null, guess: null };
}
const settle = (s: State): State => {
  const w = outcome(s);
  return w ? finish(s, w) : nextRound(s);
};

function afterCount(s: State): State {
  const [only, second] = s.leaders;
  if (only && !second) return { ...s, phase: 'verdict', accused: only, out: [...s.out, only] };
  if (only && second && s.runoff === null) return openVote(s, s.leaders);
  return nextRound(s);
}

export function reduce(s: State, a: Action): State {
  switch (a.t) {
    case 'vu':
      if (s.phase !== 'distribution') return s;
      return s.turn + 1 < s.players.length ? { ...s, turn: s.turn + 1 } : { ...s, phase: 'indices', turn: 0 };
    case 'indice':
      if (s.phase !== 'indices') return s;
      return s.turn + 1 < speakers(s).length ? { ...s, turn: s.turn + 1 } : { ...s, phase: 'debat', turn: 0, remaining: s.options.debateSeconds };
    case 'tick':
      if (s.phase !== 'debat') return s;
      return s.remaining > 1 ? { ...s, remaining: s.remaining - 1 } : openVote({ ...s, remaining: 0 }, null);
    case 'temps':
      return s.phase === 'debat' ? { ...s, remaining: Math.max(5, s.remaining + a.seconds) } : s;
    case 'finDebat':
      return s.phase === 'debat' ? openVote(s, null) : s;
    case 'vote': {
      const voter = currentPlayer(s);
      if (s.phase !== 'vote' || !voter) return s;
      if (a.target !== null && !candidates(s, voter).includes(a.target)) return s;
      const votes = { ...s.votes, [voter]: a.target };
      if (s.turn + 1 < alive(s).length) return { ...s, votes, turn: s.turn + 1 };
      return { ...s, votes, phase: 'depouillement', leaders: tally(votes).leaders };
    }
    case 'mainLevee':
      if (s.phase !== 'vote' || s.options.voteMode !== 'leve') return s;
      if (new Set(a.targets).size !== a.targets.length || a.targets.some((id) => !candidates(s).includes(id))) return s;
      return { ...s, phase: 'depouillement', leaders: [...a.targets] };
    case 'suite':
      if (s.phase === 'depouillement') return afterCount(s);
      if (s.phase === 'verdict') return s.roles[s.accused!] === 'blanc' ? { ...s, phase: 'devine' } : settle(s);
      if (s.phase === 'reponse') return s.guess?.right ? finish(s, 'blanc') : settle(s);
      return s;
    case 'devine':
      return s.phase === 'devine' ? { ...s, phase: 'reponse', guess: { text: a.text.trim(), right: sameWord(a.text, s.words.agent) } } : s;
    case 'accepte':
      return s.phase === 'reponse' && s.guess && !s.guess.right ? { ...s, guess: { ...s.guess, right: true } } : s;
    case 'clore':
      return s.phase === 'bilan' ? { ...s, phase: 'fin' } : s;
  }
}

/** Classement, avec ex aequo : deux scores égaux partagent le même rang. */
export function ranking(s: State): { id: string; score: number; rank: number }[] {
  const sorted = s.players.map(({ id }) => ({ id, score: s.scores[id] ?? 0 })).sort((x, y) => y.score - x.score);
  return sorted.map((e) => ({ ...e, rank: 1 + sorted.filter((x) => x.score > e.score).length }));
}

export const engine: GameEngine<State, Action> = {
  id: 'undercover', version: 1, reduce, isFinished: (s) => s.phase === 'fin',
};
