import type { Player } from '@/core/players/types';
import type { GameEngine } from '@/core/session/session';
import { leaders, teamsReady, type Teams } from '@/core/teams';

export type Phase = 'acte' | 'pret' | 'jeu' | 'bilan' | 'entracte' | 'fin';
/** Acte I : décrire. Acte II : un seul mot. Acte III et rappels : mimer. */
export type Mode = 'parole' | 'mot' | 'mime';

export interface Options {
  seconds: number;
  cards: number;
}
export const DEFAULT_OPTIONS: Options = { seconds: 45, cards: 30 };
/** Nombre impair : deux équipes à égalité ne peuvent pas l'être encore après un rappel. */
export const ENCORE_CARDS = 9;

export interface State {
  phase: Phase;
  options: Options;
  players: Player[];
  teams: Teams;
  /** Les mêmes cartes servent aux trois actes. */
  deck: string[];
  /** Cartes encore à trouver dans l'acte ; la première est la carte affichée. */
  pile: string[];
  act: number;
  /** Équipes qui jouent l'acte en cours : toutes, sauf lors d'un rappel. */
  active: number[];
  /** Rang dans `active` de l'équipe qui joue. */
  slot: number;
  /** Nombre de passages déjà faits par chaque équipe, pour faire tourner la vedette. */
  passages: number[];
  cards: { word: string; found: boolean }[];
  remaining: number;
  /** Points par acte puis par équipe. */
  scores: number[][];
}
export type Action =
  | { t: 'rideau'; pile: string[] }
  | { t: 'go' }
  | { t: 'tick' }
  | { t: 'trouve' }
  | { t: 'passe' }
  | { t: 'corrige'; i: number }
  | { t: 'suite' }
  | { t: 'acte' }
  | { t: 'rappel' };

export function createGame(players: readonly Player[], teams: Teams, deck: readonly string[], options: Options): State {
  if (!teamsReady(teams)) throw new Error('Il faut au moins deux équipes de deux');
  if (deck.length === 0 || new Set(deck).size !== deck.length) throw new Error('Paquet de cartes invalide');
  return {
    phase: 'acte', options, players: [...players], teams: teams.map((t) => [...t]), deck: [...deck], pile: [], act: 0, active: teams.map((_, i) => i), slot: 0,
    passages: teams.map(() => 0), cards: [], remaining: options.seconds, scores: [teams.map(() => 0)],
  };
}

export const modeOf = (s: State): Mode => (s.act === 0 ? 'parole' : s.act === 1 ? 'mot' : 'mime');
export const isEncore = (s: State): boolean => s.act > 2;
export const teamIndex = (s: State): number => s.active[s.slot % s.active.length]!;
export function star(s: State): string {
  const i = teamIndex(s);
  return s.teams[i]![s.passages[i]! % s.teams[i]!.length]!;
}
export const currentWord = (s: State): string | null => (s.phase === 'jeu' ? s.pile[0] ?? null : null);
export const foundCount = (s: State): number => s.cards.filter((c) => c.found).length;
export const totals = (s: State): number[] => s.teams.map((_, i) => s.scores.reduce((sum, act) => sum + act[i]!, 0));
/** Pile restante une fois le bilan validé, avec ses corrections. */
export function pileAfter(s: State): string[] {
  const found = new Set(s.cards.filter((c) => c.found).map((c) => c.word));
  const back = s.cards.filter((c) => !c.found).map((c) => c.word);
  // Une carte vue mais non trouvée va au fond : l'équipe suivante ne commence pas avec elle.
  return [...s.pile.filter((w) => !found.has(w) && !back.includes(w)), ...back];
}

export function reduce(s: State, a: Action): State {
  switch (a.t) {
    case 'rideau': {
      const source = isEncore(s) ? a.pile.slice(0, Math.min(ENCORE_CARDS, a.pile.length)) : a.pile;
      const valid = a.pile.length === s.deck.length && a.pile.every((w) => s.deck.includes(w));
      return s.phase === 'acte' && valid ? { ...s, phase: 'pret', pile: source } : s;
    }
    case 'go':
      return s.phase === 'pret' ? { ...s, phase: 'jeu', cards: [], remaining: s.options.seconds } : s;
    case 'tick':
      if (s.phase !== 'jeu') return s;
      if (s.remaining > 1) return { ...s, remaining: s.remaining - 1 };
      return { ...s, phase: 'bilan', remaining: 0, cards: [...s.cards, { word: s.pile[0]!, found: false }] };
    case 'trouve': {
      const word = currentWord(s);
      if (word === null) return s;
      const pile = s.pile.slice(1);
      return { ...s, pile, cards: [...s.cards, { word, found: true }], phase: pile.length > 0 ? 'jeu' : 'bilan' };
    }
    case 'passe':
      return s.phase === 'jeu' && s.pile.length > 1 ? { ...s, pile: [...s.pile.slice(1), s.pile[0]!] } : s;
    case 'corrige':
      return s.phase === 'bilan' && s.cards[a.i] ? { ...s, cards: s.cards.map((c, i) => (i === a.i ? { ...c, found: !c.found } : c)) } : s;
    case 'suite': {
      if (s.phase !== 'bilan') return s;
      const team = teamIndex(s);
      const pile = pileAfter(s);
      const next: State = {
        ...s, pile, cards: [], remaining: s.options.seconds, slot: (s.slot + 1) % s.active.length,
        passages: s.passages.map((n, i) => (i === team ? n + 1 : n)),
        scores: s.scores.map((act, k) => (k === s.act ? act.map((n, i) => (i === team ? n + foundCount(s) : n)) : act)),
      };
      if (pile.length > 0) return { ...next, phase: 'pret' };
      return { ...next, phase: s.act < 2 ? 'entracte' : 'fin' };
    }
    case 'acte':
      return s.phase === 'entracte' ? { ...s, phase: 'acte', act: s.act + 1, scores: [...s.scores, s.teams.map(() => 0)] } : s;
    case 'rappel': {
      const tied = leaders(totals(s));
      return s.phase === 'fin' && tied.length > 1 ? { ...s, phase: 'acte', act: s.act + 1, active: tied, slot: 0, scores: [...s.scores, s.teams.map(() => 0)] } : s;
    }
  }
}
export const engine: GameEngine<State, Action> = { id: 'mimes', version: 1, reduce, isFinished: (s) => s.phase === 'fin' };
