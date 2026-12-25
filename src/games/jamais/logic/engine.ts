import type { Drawn } from '@/core/cards/custom';
import type { Level } from '@/core/cards/levels';
import type { Player } from '@/core/players/types';
import type { GameEngine } from '@/core/session/session';

export type Phase = 'carte' | 'plouf' | 'fin';
export interface Options {
  level: Level;
  /** Noix de coco à garder, ou points d'aventure à gagner. */
  mode: 'vies' | 'points';
  lives: number;
  /** Nombre de cartes d'une partie aux points. */
  cards: number;
  custom: boolean;
}
export const DEFAULT_OPTIONS: Options = { level: 'famille', mode: 'vies', lives: 5, cards: 20, custom: true };

interface Snapshot {
  scores: Record<string, number>;
  out: string[][];
  card: Drawn;
  turn: number;
  count: number;
}
export interface State {
  phase: Phase;
  options: Options;
  players: Player[];
  /** Noix restantes ou points gagnés. */
  scores: Record<string, number>;
  /** Personnes sorties, par carte : celles de la dernière liste sont tombées en même temps. */
  out: string[][];
  card: Drawn;
  used: string[];
  /** Avance à chaque carte, même sautée : la lecture change de main. */
  turn: number;
  /** Cartes jouées pour de bon. */
  count: number;
  undo: Snapshot | null;
}
export type Action =
  | { t: 'suivante'; who: string[]; next: Drawn }
  | { t: 'saute'; next: Drawn }
  | { t: 'annule' }
  | { t: 'continue' };

export function createGame(players: readonly Player[], options: Options, first: Drawn): State {
  if (players.length < 3) throw new Error('Il faut au moins 3 personnes');
  return {
    phase: 'carte', options, players: [...players], scores: Object.fromEntries(players.map((p) => [p.id, options.mode === 'vies' ? options.lives : 0])),
    out: [], card: first, used: [first.id], turn: 0, count: 0, undo: null,
  };
}

export const inPlay = (s: State): Player[] => {
  const gone = new Set(s.out.flat());
  return s.players.filter((p) => !gone.has(p.id));
};
/** La personne qui lit la carte à voix haute : chacun son tour, dans l'ordre de la table. */
export function reader(s: State): Player {
  const people = inPlay(s);
  return (people.length > 0 ? people : s.players)[s.turn % Math.max(1, people.length)]!;
}
const over = (s: State): boolean => (s.options.mode === 'vies' ? inPlay(s).length <= 1 : s.count >= s.options.cards);

export function reduce(s: State, a: Action): State {
  switch (a.t) {
    case 'suivante': {
      if (s.phase !== 'carte') return s;
      const lives = s.options.mode === 'vies';
      const playing = new Set(inPlay(s).map((p) => p.id));
      const who = [...new Set(a.who)].filter((id) => playing.has(id));
      const scores = { ...s.scores };
      for (const id of who) scores[id]! += lives ? -1 : 1;
      const fallen = lives ? who.filter((id) => scores[id]! <= 0) : [];
      const next: State = {
        ...s, scores, out: fallen.length > 0 ? [...s.out, fallen] : s.out, card: a.next, used: [...s.used, a.next.id], turn: s.turn + 1, count: s.count + 1,
        undo: { scores: s.scores, out: s.out, card: s.card, turn: s.turn, count: s.count },
      };
      return { ...next, phase: fallen.length > 0 ? 'plouf' : over(next) ? 'fin' : 'carte' };
    }
    case 'saute':
      return s.phase === 'carte'
        ? { ...s, card: a.next, used: [...s.used, a.next.id], turn: s.turn + 1, undo: { scores: s.scores, out: s.out, card: s.card, turn: s.turn, count: s.count } }
        : s;
    case 'annule':
      return s.undo && s.phase !== 'fin' ? { ...s, ...s.undo, phase: 'carte', undo: null } : s;
    case 'continue':
      return s.phase === 'plouf' ? { ...s, phase: over(s) ? 'fin' : 'carte' } : s;
  }
}
export const engine: GameEngine<State, Action> = { id: 'jamais', version: 1, reduce, isFinished: (s) => s.phase === 'fin' };

/** Vies : la dernière personne en jeu, ou les dernières tombées ensemble. Points : les plus aventureuses. */
export function winners(s: State): string[] {
  if (s.options.mode === 'vies') {
    const left = inPlay(s);
    return left.length > 0 ? left.map((p) => p.id) : s.out.at(-1) ?? [];
  }
  const best = Math.max(...Object.values(s.scores));
  return s.players.filter((p) => s.scores[p.id] === best).map((p) => p.id);
}
/** Aux points, les plus sages ont aussi droit à leur titre. */
export function wisest(s: State): string[] {
  const values = Object.values(s.scores);
  const low = Math.min(...values);
  return s.options.mode === 'points' && low < Math.max(...values) ? s.players.filter((p) => s.scores[p.id] === low).map((p) => p.id) : [];
}
/** Classement : les gagnants d'abord, puis l'ordre inverse des chutes ou les points. */
export function ranking(s: State): { id: string; rank: number }[] {
  const groups: string[][] = s.options.mode === 'vies'
    ? [inPlay(s).map((p) => p.id), ...[...s.out].reverse()].filter((g) => g.length > 0)
    : [...new Set(Object.values(s.scores))].sort((x, y) => y - x).map((n) => s.players.filter((p) => s.scores[p.id] === n).map((p) => p.id));
  let rank = 1;
  return groups.flatMap((g) => {
    const rows = g.map((id) => ({ id, rank }));
    rank += g.length;
    return rows;
  });
}
