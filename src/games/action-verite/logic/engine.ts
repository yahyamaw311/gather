import type { Drawn } from '@/core/cards/custom';
import type { Level } from '@/core/cards/levels';
import type { Player } from '@/core/players/types';
import { pick, type Rng } from '@/core/random';
import type { GameEngine } from '@/core/session/session';
import { de } from '@/i18n';

export type Kind = 'action' | 'verite';
export type Phase = 'tirage' | 'choix' | 'carte' | 'fin';
export interface Options {
  level: Level;
  /** La bouteille tourne, ou les lampions choisissent au hasard. */
  draw: 'bouteille' | 'hasard';
  turns: number;
  /** Mélange les cartes écrites par le groupe. */
  custom: boolean;
}
export const DEFAULT_OPTIONS: Options = { level: 'famille', draw: 'bouteille', turns: 20, custom: true };

export interface Tally {
  action: number;
  verite: number;
  passe: number;
}
export interface State {
  phase: Phase;
  options: Options;
  players: Player[];
  /** Tours terminés. */
  turn: number;
  current: string | null;
  /** Dernière personne passée, pour que les lampions n'insistent pas. */
  last: string | null;
  /** Position de repos de la bouteille, gardée d'un tour à l'autre. */
  angle: number;
  card: (Drawn & { kind: Kind }) | null;
  /** Une autre carte peut être demandée une fois par tour. */
  swapped: boolean;
  used: string[];
  tally: Record<string, Tally>;
}
export type Action =
  | { t: 'designe'; id: string; angle: number }
  | { t: 'pioche'; kind: Kind; card: Drawn }
  | { t: 'echange'; card: Drawn }
  | { t: 'fait' }
  | { t: 'passe' };

export function createGame(players: readonly Player[], options: Options): State {
  if (players.length < 2) throw new Error('Il faut au moins 2 personnes');
  return {
    phase: 'tirage', options, players: [...players], turn: 0, current: null, last: null, angle: 0, card: null, swapped: false, used: [],
    tally: Object.fromEntries(players.map((p) => [p.id, { action: 0, verite: 0, passe: 0 }])),
  };
}

function close(s: State, what: keyof Tally): State {
  const id = s.current!;
  const turn = s.turn + 1;
  const mine = s.tally[id]!;
  return { ...s, phase: turn >= s.options.turns ? 'fin' : 'tirage', turn, current: null, last: id, card: null, swapped: false, tally: { ...s.tally, [id]: { ...mine, [what]: mine[what] + 1 } } };
}

export function reduce(s: State, a: Action): State {
  switch (a.t) {
    case 'designe':
      return s.phase === 'tirage' && s.players.some((p) => p.id === a.id) ? { ...s, phase: 'choix', current: a.id, angle: a.angle } : s;
    case 'pioche':
      return s.phase === 'choix' ? { ...s, phase: 'carte', card: { id: a.card.id, text: a.card.text, kind: a.kind }, used: [...s.used, a.card.id] } : s;
    case 'echange':
      return s.phase === 'carte' && s.card && !s.swapped ? { ...s, swapped: true, card: { id: a.card.id, text: a.card.text, kind: s.card.kind }, used: [...s.used, a.card.id] } : s;
    case 'fait':
      return s.phase === 'carte' && s.card ? close(s, s.card.kind) : s;
    case 'passe':
      return s.phase === 'choix' || s.phase === 'carte' ? close(s, 'passe') : s;
  }
}
export const engine: GameEngine<State, Action> = { id: 'action-verite', version: 1, reduce, isFinished: (s) => s.phase === 'fin' };

/** Tirage par les lampions : au hasard, mais jamais deux fois de suite la même personne au-delà de deux joueurs. */
export function drawPerson(rng: Rng, s: State, previous: string | null): string {
  const turns = (id: string) => { const t = s.tally[id]!; return t.action + t.verite + t.passe; };
  const others = s.players.filter((p) => s.players.length === 2 || p.id !== previous);
  // Les personnes les moins appelées ont deux chances, pour que la soirée tourne.
  const least = Math.min(...others.map((p) => turns(p.id)));
  return pick(rng, others.flatMap((p) => (turns(p.id) === least ? [p.id, p.id] : [p.id])));
}

/** Remplace {autre} par le prénom d'une autre personne, avec l'élision. */
export function personalize(rng: Rng, text: string, players: readonly Player[], me: string): string {
  if (!text.includes('{autre}')) return text;
  const name = pick(rng, players.filter((p) => p.id !== me)).name;
  const vowel = /^d’/.test(de(name));
  return text.replace(/\b([Dd])e \{autre\}/g, (_, d: string) => (vowel ? `${d}’${name}` : `${d}e ${name}`)).replace(/\b([Qq])ue \{autre\}/g, (_, q: string) => (vowel ? `${q}u’${name}` : `${q}ue ${name}`)).replaceAll('{autre}', name);
}
/** Durée demandée par la carte (« pendant 30 secondes »), pour proposer un chrono. */
export function secondsIn(text: string): number | null {
  const m = /(\d+)\s*secondes/.exec(text);
  if (m) return Math.min(180, Number(m[1]));
  return /\bune minute\b/i.test(text) ? 60 : null;
}

export type Badge = 'etoile' | 'action' | 'verite' | 'mystere' | 'equilibre' | 'reserve';
/** Un titre gentil pour chaque personne, selon sa soirée. */
export function badges(s: State): Record<string, Badge> {
  const done = (id: string) => s.tally[id]!.action + s.tally[id]!.verite;
  const best = Math.max(...s.players.map((p) => done(p.id)));
  return Object.fromEntries(s.players.map(({ id }) => {
    const t = s.tally[id]!;
    const badge: Badge = best > 0 && done(id) === best ? 'etoile' : t.action + t.verite + t.passe === 0 ? 'reserve' : t.passe > done(id) ? 'mystere' : t.action > t.verite ? 'action' : t.verite > t.action ? 'verite' : 'equilibre';
    return [id, badge];
  }));
}
/** Avancement de la soirée, de 0 (coucher de soleil) à 1 (minuit). */
export const night = (s: State): number => Math.min(1, s.turn / s.options.turns);
/** Heure de la soirée : elle commence à 20 h et finit à minuit. */
export function hour(s: State): string {
  const minutes = Math.round((240 * night(s)) / 5) * 5;
  if (minutes >= 240) return 'minuit';
  return `${20 + Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`;
}
