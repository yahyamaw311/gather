import type { Player } from '@/core/players/types';
import { shuffle, type Rng } from '@/core/random';
import type { GameEngine } from '@/core/session/session';
import { tally } from '@/core/vote';
import { deckOf, isValid, type Composition, type RoleId } from './roles';

export type VoteMode = 'leve' | 'secret';

export interface Options {
  /** null : composition proposée selon le nombre de joueurs. */
  composition: Composition | null;
  debateSeconds: number;
  voteMode: VoteMode;
  /** Le rôle d'une personne éliminée est montré à tous. */
  showRoles: boolean;
}

export const DEFAULT_OPTIONS: Options = { composition: null, debateSeconds: 180, voteMode: 'leve', showRoles: true };

export type NightStep = 'cupidon' | 'garde' | 'voyante' | 'loups' | 'sorciere';
export type Cause = 'loups' | 'poison' | 'vote' | 'tir' | 'chagrin';
export type Winner = 'village' | 'loups' | 'amoureux' | 'personne';
export type Phase =
  | 'distribution' | 'nuit' | 'lettres' | 'annonce' | 'chasseur' | 'debat' | 'vote' | 'depouillement' | 'fin';

export interface Death {
  id: string;
  cause: Cause;
}

export interface LogEntry extends Death {
  /** Nuit ou jour, avec son numéro. */
  when: 'nuit' | 'jour';
  day: number;
}

export interface NightActs {
  protege: string | null;
  /** Personne observée par la Voyante, tant que la carte est retournée. */
  vision: string | null;
  proie: string | null;
  sauvee: boolean;
  poison: string | null;
}

export interface State {
  phase: Phase;
  options: Options & { composition: Composition };
  players: Player[];
  roles: Record<string, RoleId>;
  dead: string[];
  /** Numéro de la nuit et du jour qui la suit, à partir de 1. */
  day: number;
  turn: number;
  steps: NightStep[];
  step: number;
  night: NightActs;
  lastProtected: string | null;
  potions: { vie: boolean; mort: boolean };
  lovers: [string, string] | null;
  announce: { kind: 'aube' | 'vote' | 'tir'; deaths: Death[] } | null;
  /** Chasseur éliminé qui doit encore tirer. */
  hunter: string | null;
  /** Ce qui suit l'annonce en cours. */
  next: 'debat' | 'nuit';
  remaining: number;
  votes: Record<string, string | null>;
  runoff: string[] | null;
  /** Résultat du vote : une personne, plusieurs à égalité, ou personne. */
  leaders: string[];
  winner: Winner | null;
  log: LogEntry[];
}

export type Action =
  | { t: 'vu' }
  | { t: 'cupidon'; pair: [string, string] }
  | { t: 'garde'; target: string }
  | { t: 'voyante'; target: string }
  | { t: 'loups'; target: string | null }
  | { t: 'sorciere'; heal: boolean; poison: string | null }
  /** Fin d'un appel sans action : rôle déjà éliminé, ou vision refermée. */
  | { t: 'passe' }
  | { t: 'suite' }
  | { t: 'tir'; target: string }
  | { t: 'tick' }
  | { t: 'temps'; seconds: number }
  | { t: 'finDebat' }
  | { t: 'vote'; target: string | null }
  | { t: 'mainLevee'; targets: string[] };

const NO_ACTS: NightActs = { protege: null, vision: null, proie: null, sauvee: false, poison: null };

export function createGame(players: readonly Player[], options: Options & { composition: Composition }, rng: Rng): State {
  if (!isValid(options.composition, players.length)) throw new Error('Composition impossible');
  const deck = shuffle(rng, deckOf(options.composition, players.length));
  return {
    phase: 'distribution',
    options,
    players: [...players],
    roles: Object.fromEntries(players.map((p, i) => [p.id, deck[i]!])),
    dead: [],
    day: 1,
    turn: 0,
    steps: [],
    step: 0,
    night: NO_ACTS,
    lastProtected: null,
    potions: { vie: true, mort: true },
    lovers: null,
    announce: null,
    hunter: null,
    next: 'debat',
    remaining: options.debateSeconds,
    votes: {},
    runoff: null,
    leaders: [],
    winner: null,
    log: [],
  };
}

// --- Lectures ----------------------------------------------------------------------------------------
export const isAlive = (s: State, id: string): boolean => !s.dead.includes(id);
export const alive = (s: State): string[] => s.players.map((p) => p.id).filter((id) => isAlive(s, id));
export const isWolf = (s: State, id: string): boolean => s.roles[id] === 'loup';
export const holder = (s: State, role: RoleId): string | null => s.players.find((p) => s.roles[p.id] === role)?.id ?? null;

const STEP_ROLE: Record<NightStep, RoleId> = { cupidon: 'cupidon', garde: 'garde', voyante: 'voyante', loups: 'loup', sorciere: 'sorciere' };

export const currentStep = (s: State): NightStep | null => (s.phase === 'nuit' ? s.steps[s.step] ?? null : null);

/** Quelqu'un peut répondre à cet appel. Sinon, l'app appelle quand même le rôle et attend un délai crédible. */
export function isAwake(s: State, step: NightStep): boolean {
  return alive(s).some((id) => s.roles[id] === STEP_ROLE[step]);
}

/** Personnes que l'étape en cours permet de désigner. */
export function targets(s: State): string[] {
  if (s.phase === 'chasseur') return alive(s);
  switch (currentStep(s)) {
    case 'cupidon': return alive(s);
    case 'garde': return alive(s).filter((id) => id !== s.lastProtected);
    case 'voyante': return alive(s).filter((id) => s.roles[id] !== 'voyante');
    case 'loups': return alive(s).filter((id) => !isWolf(s, id));
    case 'sorciere': return alive(s).filter((id) => s.roles[id] !== 'sorciere' && id !== s.night.proie);
    default: return [];
  }
}

export function currentPlayer(s: State): string | null {
  if (s.phase === 'distribution' || s.phase === 'lettres') return s.players[s.turn]?.id ?? null;
  if (s.phase === 'vote' && s.options.voteMode === 'secret') return alive(s)[s.turn] ?? null;
  return null;
}

export function candidates(s: State, voter?: string): string[] {
  return (s.runoff ?? alive(s)).filter((id) => id !== voter);
}

export function loverOf(s: State, id: string): string | null {
  if (!s.lovers?.includes(id)) return null;
  return s.lovers[0] === id ? s.lovers[1] : s.lovers[0];
}

/** Un loup et un villageois amoureux : ils forment leur propre camp. */
export function mixedLovers(s: State): boolean {
  return s.lovers !== null && isWolf(s, s.lovers[0]) !== isWolf(s, s.lovers[1]);
}

export function victory(s: State): Winner | null {
  const left = alive(s);
  if (left.length === 0) return 'personne';
  const wolves = left.filter((id) => isWolf(s, id));
  const others = left.length - wolves.length;
  const couple = s.lovers !== null && mixedLovers(s) && s.lovers.every((id) => isAlive(s, id));
  if (couple && left.length === 2) return 'amoureux';
  if (wolves.length === 0) return 'village';
  if (others === 0) return 'loups';
  if (couple) return null;
  // À égalité de nombre, les loups bloquent tous les votes. Seuls le tir du Chasseur ou le poison peuvent encore tout changer.
  const upset = left.some((id) => s.roles[id] === 'chasseur' || (s.roles[id] === 'sorciere' && s.potions.mort));
  return wolves.length >= others && !upset ? 'loups' : null;
}

// --- Enchaînements -------------------------------------------------------------------------------------
/** Ajoute des morts, puis les morts de chagrin, et note si le Chasseur doit tirer. */
function bury(s: State, victims: readonly Death[], when: LogEntry['when']): { state: State; deaths: Death[] } {
  const deaths: Death[] = [];
  const queue = [...victims];
  while (queue.length > 0) {
    const d = queue.shift()!;
    if (!isAlive(s, d.id) || deaths.some((x) => x.id === d.id)) continue;
    deaths.push(d);
    const lover = loverOf(s, d.id);
    if (lover) queue.push({ id: lover, cause: 'chagrin' });
  }
  const dead = [...s.dead, ...deaths.map((d) => d.id)];
  const hunter = deaths.find((d) => s.roles[d.id] === 'chasseur')?.id ?? s.hunter;
  return {
    state: { ...s, dead, hunter, log: [...s.log, ...deaths.map((d) => ({ ...d, when, day: s.day }))] },
    deaths,
  };
}

function nightSteps(s: State): NightStep[] {
  const has = (role: 'garde' | 'voyante' | 'sorciere') => s.options.composition.specials.includes(role);
  return [...(has('garde') ? ['garde' as const] : []), ...(has('voyante') ? ['voyante' as const] : []), 'loups', ...(has('sorciere') ? ['sorciere' as const] : [])];
}

function startNight(s: State, day: number): State {
  return {
    ...s, phase: 'nuit', day, steps: nightSteps(s), step: 0, night: NO_ACTS, announce: null,
    votes: {}, runoff: null, leaders: [], turn: 0,
  };
}

function afterDeal(s: State): State {
  // Cupidon agit avant la première vraie nuit, pour que les amoureux se connaissent à temps.
  if (s.options.composition.specials.includes('cupidon')) return { ...s, phase: 'nuit', turn: 0, steps: ['cupidon'], step: 0 };
  return startNight(s, 1);
}

function nextStep(s: State): State {
  if (s.step + 1 < s.steps.length) return { ...s, step: s.step + 1 };
  return dawn(s);
}

function dawn(s: State): State {
  const { proie, protege, sauvee, poison } = s.night;
  const victims: Death[] = [];
  if (proie && proie !== protege && !sauvee) victims.push({ id: proie, cause: 'loups' });
  if (poison) victims.push({ id: poison, cause: 'poison' });
  const { state, deaths } = bury(s, victims, 'nuit');
  return { ...state, phase: 'annonce', announce: { kind: 'aube', deaths }, next: 'debat', lastProtected: protege };
}

function afterAnnounce(s: State): State {
  if (s.hunter && alive(s).length > 0) return { ...s, phase: 'chasseur' };
  const winner = victory(s);
  if (winner) return { ...s, hunter: null, phase: 'fin', winner };
  if (s.next === 'nuit') return startNight(s, s.day + 1);
  return { ...s, phase: 'debat', announce: null, remaining: s.options.debateSeconds };
}

function openVote(s: State, runoff: string[] | null): State {
  return { ...s, phase: 'vote', turn: 0, votes: {}, runoff, leaders: [] };
}

function afterCount(s: State): State {
  const [only, second] = s.leaders;
  if (only && second && s.runoff === null) return openVote(s, s.leaders);
  if (only && !second) {
    const { state, deaths } = bury(s, [{ id: only, cause: 'vote' }], 'jour');
    return { ...state, phase: 'annonce', announce: { kind: 'vote', deaths }, next: 'nuit' };
  }
  // Personne n'a de voix, ou deuxième égalité : le village va dormir sans décision.
  return { ...s, phase: 'annonce', announce: { kind: 'vote', deaths: [] }, next: 'nuit' };
}

export function reduce(s: State, a: Action): State {
  const step = currentStep(s);
  switch (a.t) {
    case 'vu': {
      if (s.phase !== 'distribution' && s.phase !== 'lettres') return s;
      if (s.turn + 1 < s.players.length) return { ...s, turn: s.turn + 1 };
      return s.phase === 'distribution' ? afterDeal(s) : startNight(s, 1);
    }
    case 'cupidon': {
      const [x, y] = a.pair;
      if (step !== 'cupidon' || x === y || !targets(s).includes(x) || !targets(s).includes(y)) return s;
      return { ...s, lovers: [x, y], phase: 'lettres', turn: 0 };
    }
    case 'garde':
      if (step !== 'garde' || !isAwake(s, step) || !targets(s).includes(a.target)) return s;
      return nextStep({ ...s, night: { ...s.night, protege: a.target } });
    case 'voyante':
      if (step !== 'voyante' || !isAwake(s, step) || s.night.vision !== null || !targets(s).includes(a.target)) return s;
      return { ...s, night: { ...s.night, vision: a.target } };
    case 'loups':
      if (step !== 'loups' || (a.target !== null && !targets(s).includes(a.target))) return s;
      return nextStep({ ...s, night: { ...s.night, proie: a.target } });
    case 'sorciere': {
      if (step !== 'sorciere' || !isAwake(s, step)) return s;
      if (a.heal && (!s.potions.vie || s.night.proie === null)) return s;
      if (a.poison !== null && (!s.potions.mort || !targets(s).includes(a.poison))) return s;
      return nextStep({
        ...s,
        night: { ...s.night, sauvee: a.heal, poison: a.poison },
        potions: { vie: s.potions.vie && !a.heal, mort: s.potions.mort && a.poison === null },
      });
    }
    case 'passe': {
      if (!step) return s;
      if (step === 'voyante' && s.night.vision !== null) return nextStep({ ...s, night: { ...s.night, vision: null } });
      return isAwake(s, step) ? s : nextStep(s);
    }
    case 'suite':
      if (s.phase === 'annonce') return afterAnnounce(s);
      if (s.phase === 'depouillement') return afterCount(s);
      return s;
    case 'tir': {
      if (s.phase !== 'chasseur' || !targets(s).includes(a.target)) return s;
      const { state, deaths } = bury({ ...s, hunter: null }, [{ id: a.target, cause: 'tir' }], s.next === 'debat' ? 'nuit' : 'jour');
      return { ...state, phase: 'annonce', announce: { kind: 'tir', deaths } };
    }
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
    case 'mainLevee': {
      if (s.phase !== 'vote' || s.options.voteMode !== 'leve') return s;
      if (new Set(a.targets).size !== a.targets.length || a.targets.some((id) => !candidates(s).includes(id))) return s;
      return { ...s, phase: 'depouillement', leaders: [...a.targets] };
    }
  }
}

export const engine: GameEngine<State, Action> = {
  id: 'loup-garou',
  version: 1,
  reduce,
  isFinished: (s) => s.phase === 'fin',
};
