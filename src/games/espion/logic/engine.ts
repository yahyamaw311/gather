import type { Player } from '@/core/players/types';
import { pick, sample, shuffle, type Rng } from '@/core/random';
import type { GameEngine } from '@/core/session/session';

export type Phase = 'embarquement' | 'questions' | 'accuse' | 'vote' | 'resultat' | 'final' | 'verdict' | 'devoile' | 'devine' | 'bilan' | 'fin';
export type Majority = 'unanime' | 'majorite';
export type Winner = 'voyageurs' | 'espion';
/** Ce qui a mis fin au voyage. */
export type Reason = 'demasque' | 'innocent' | 'fuite' | 'trouve' | 'rate' | 'rattrape' | 'fausse';

export interface Options {
  seconds: number;
  /** Nombre de destinations possibles affichées à tous. */
  board: number;
  majority: Majority;
  lastChance: boolean;
}
export const DEFAULT_OPTIONS: Options = { seconds: 480, board: 20, majority: 'majorite', lastChance: true };

export interface PlaceData {
  id: string;
  roles: readonly string[];
}

export interface State {
  phase: Phase;
  options: Options;
  players: Player[];
  place: string;
  board: string[];
  spy: string;
  roles: Record<string, string>;
  first: string;
  turn: number;
  remaining: number;
  /** Chacun n'a qu'une accusation par voyage. */
  used: string[];
  accuser: string | null;
  suspect: string | null;
  agree: string[];
  runoff: string[] | null;
  guess: string | null;
  reason: Reason | null;
  winner: Winner | null;
  gains: Record<string, number>;
  scores: Record<string, number>;
  trip: number;
}

export type Action =
  | { t: 'vu' }
  | { t: 'tick' }
  | { t: 'temps'; seconds: number }
  | { t: 'accuser' }
  | { t: 'designe'; accuser: string; suspect: string }
  | { t: 'annule' }
  | { t: 'vote'; agree: string[] }
  | { t: 'suite' }
  | { t: 'mainLevee'; targets: string[] }
  | { t: 'seDevoile' }
  | { t: 'jeSuis'; id: string }
  | { t: 'devine'; place: string }
  | { t: 'clore' };

export const POINTS = { voyageur: 1, accusateur: 1, fuite: 2, rattrape: 2, devine: 4, innocent: 4, fausse: 4 } as const;

export function createGame(players: readonly Player[], options: Options, place: PlaceData, all: readonly PlaceData[], rng: Rng, before?: Pick<State, 'scores' | 'trip'>): State {
  if (players.length < 4 || players.length > 10) throw new Error('De 4 à 10 joueurs');
  const ids = players.map((p) => p.id);
  const spy = pick(rng, ids);
  const roles = shuffle(rng, [...place.roles]);
  const travellers = ids.filter((id) => id !== spy);
  const others = sample(rng, all.filter((p) => p.id !== place.id), Math.min(options.board, all.length) - 1).map((p) => p.id);
  return {
    phase: 'embarquement', options, players: [...players], place: place.id,
    // Ordre alphabétique : la position ne dit rien du vrai lieu.
    board: [...others, place.id].sort((a, b) => a.localeCompare(b, 'fr')),
    spy, roles: Object.fromEntries(travellers.map((id, i) => [id, roles[i % roles.length]!])),
    first: pick(rng, ids), turn: 0, remaining: options.seconds, used: [], accuser: null, suspect: null, agree: [], runoff: null,
    guess: null, reason: null, winner: null, gains: {},
    scores: before ? { ...before.scores } : Object.fromEntries(ids.map((id) => [id, 0])),
    trip: (before?.trip ?? 0) + 1,
  };
}

const ids = (s: State) => s.players.map((p) => p.id);
export const currentPlayer = (s: State): string | null => (s.phase === 'embarquement' ? s.players[s.turn]?.id ?? null : null);
export const voters = (s: State): string[] => ids(s).filter((id) => id !== s.suspect);
export const canAccuse = (s: State): string[] => ids(s).filter((id) => !s.used.includes(id));
export const finalists = (s: State): string[] => s.runoff ?? ids(s);

export function passes(s: State): boolean {
  const all = voters(s).length;
  return s.options.majority === 'unanime' ? s.agree.length === all : s.agree.length * 2 > all;
}

export function gainsFor(s: State, reason: Reason): Record<string, number> {
  const caught = reason === 'demasque' || reason === 'rate';
  return Object.fromEntries(ids(s).map((id) => {
    if (caught) {
      if (id === s.spy) return [id, 0];
      return [id, POINTS.voyageur + (reason === 'demasque' && id === s.accuser ? POINTS.accusateur : 0)];
    }
    if (id !== s.spy) return [id, 0];
    const key = reason === 'fuite' ? 'fuite' : reason === 'rattrape' ? 'rattrape' : reason === 'trouve' ? 'devine' : reason === 'fausse' ? 'fausse' : 'innocent';
    return [id, POINTS[key]];
  }));
}

function finish(s: State, reason: Reason): State {
  const gains = gainsFor(s, reason);
  return {
    ...s, phase: 'bilan', reason, gains,
    winner: reason === 'demasque' || reason === 'rate' ? 'voyageurs' : 'espion',
    scores: Object.fromEntries(ids(s).map((id) => [id, (s.scores[id] ?? 0) + gains[id]!])),
  };
}
const back = (s: State): State => ({ ...s, phase: 'questions', accuser: null, suspect: null, agree: [] });

export function reduce(s: State, a: Action): State {
  switch (a.t) {
    case 'vu':
      if (s.phase !== 'embarquement') return s;
      return s.turn + 1 < s.players.length ? { ...s, turn: s.turn + 1 } : { ...s, phase: 'questions', turn: 0 };
    case 'tick':
      if (s.phase !== 'questions') return s;
      return s.remaining > 1 ? { ...s, remaining: s.remaining - 1 } : { ...s, remaining: 0, phase: 'final', runoff: null };
    case 'temps':
      return s.phase === 'questions' ? { ...s, remaining: Math.max(5, s.remaining + a.seconds) } : s;
    case 'accuser':
      return s.phase === 'questions' && canAccuse(s).length > 0 ? { ...s, phase: 'accuse' } : s;
    case 'designe':
      if (s.phase !== 'accuse' || a.accuser === a.suspect || !canAccuse(s).includes(a.accuser) || !ids(s).includes(a.suspect)) return s;
      return { ...s, phase: 'vote', accuser: a.accuser, suspect: a.suspect, used: [...s.used, a.accuser], agree: [] };
    case 'annule':
      return s.phase === 'accuse' || s.phase === 'devoile' ? back(s) : s;
    case 'vote': {
      if (s.phase !== 'vote' || !s.accuser) return s;
      const can = voters(s);
      // La personne qui accuse est forcément d'accord.
      return { ...s, phase: 'resultat', agree: [...new Set([s.accuser, ...a.agree])].filter((id) => can.includes(id)) };
    }
    case 'mainLevee': {
      if (s.phase !== 'final' || new Set(a.targets).size !== a.targets.length || a.targets.some((id) => !finalists(s).includes(id))) return s;
      if (a.targets.length === 1) return { ...s, phase: 'verdict', accuser: null, suspect: a.targets[0]! };
      if (a.targets.length > 1 && s.runoff === null) return { ...s, runoff: ids(s).filter((id) => a.targets.includes(id)) };
      return finish({ ...s, accuser: null, suspect: null }, 'fuite');
    }
    case 'suite':
      if (s.phase === 'resultat') return passes(s) ? { ...s, phase: 'verdict' } : back(s);
      if (s.phase === 'verdict') {
        if (s.suspect !== s.spy) return finish(s, 'innocent');
        return s.options.lastChance ? { ...s, phase: 'devine' } : finish(s, 'demasque');
      }
      return s;
    case 'seDevoile':
      return s.phase === 'questions' ? { ...s, phase: 'devoile' } : s;
    case 'jeSuis':
      if (s.phase !== 'devoile' || !ids(s).includes(a.id)) return s;
      return a.id === s.spy ? { ...s, phase: 'devine', suspect: null, accuser: null } : finish({ ...s, suspect: a.id }, 'fausse');
    case 'devine': {
      if (s.phase !== 'devine' || !s.board.includes(a.place)) return s;
      const right = a.place === s.place;
      // suspect renseigné : l'espion vient d'être démasqué, c'est sa dernière chance.
      return finish({ ...s, guess: a.place }, s.suspect ? (right ? 'rattrape' : 'demasque') : right ? 'trouve' : 'rate');
    }
    case 'clore':
      return s.phase === 'bilan' ? { ...s, phase: 'fin' } : s;
  }
}

export function ranking(s: State): { id: string; score: number; rank: number }[] {
  const sorted = ids(s).map((id) => ({ id, score: s.scores[id] ?? 0 })).sort((x, y) => y.score - x.score);
  return sorted.map((e) => ({ ...e, rank: 1 + sorted.filter((x) => x.score > e.score).length }));
}

export const engine: GameEngine<State, Action> = { id: 'espion', version: 1, reduce, isFinished: (s) => s.phase === 'fin' };
