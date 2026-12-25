import { int, pick, sample, seeded, type Rng } from '@/core/random';
import { packSession, unpackSession } from '@/core/session/session';
import { makePlayers } from '@/testing/players';
import {
  alive, candidates, createGame, currentPlayer, currentStep, DEFAULT_OPTIONS, engine, holder, isAwake, isWolf, mixedLovers, reduce, targets, victory,
  type Action, type Options, type State,
} from '../logic/engine';
import { balance, deckOf, isValid, maxWolves, SPECIALS, suggest, villagers, type Composition, type RoleId } from '../logic/roles';

const SIZES = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];

function make(n: number, composition: Composition = suggest(n), o: Partial<Options> = {}, seed = 1): State {
  return createGame(makePlayers(n), { ...DEFAULT_OPTIONS, ...o, composition }, seeded(seed));
}
/** Partie dont les rôles sont imposés, dans l'ordre j1, j2, j3… */
function fixed(roles: RoleId[], o: Partial<Options> = {}): State {
  const composition: Composition = {
    loups: roles.filter((r) => r === 'loup').length,
    specials: SPECIALS.filter((r) => roles.includes(r)),
  };
  const s = make(roles.length, composition, o);
  return { ...s, roles: Object.fromEntries(s.players.map((p, i) => [p.id, roles[i]!])) };
}
const run = (s: State, ...actions: Action[]) => actions.reduce(reduce, s);
function deal(s: State): State {
  while (s.phase === 'distribution') s = reduce(s, { t: 'vu' });
  return s;
}
const letters = (s: State): State => {
  while (s.phase === 'lettres') s = reduce(s, { t: 'vu' });
  return s;
};
/** Joue une nuit entière selon un plan ; les rôles éliminés passent. */
function night(s: State, plan: { garde?: string; voyante?: string; loups?: string | null; vie?: boolean; mort?: string } = {}): State {
  while (s.phase === 'nuit') {
    const step = currentStep(s)!;
    const before = s;
    if (!isAwake(s, step)) s = reduce(s, { t: 'passe' });
    else if (step === 'garde') s = reduce(s, { t: 'garde', target: plan.garde ?? targets(s)[0]! });
    else if (step === 'voyante') s = run(s, { t: 'voyante', target: plan.voyante ?? targets(s)[0]! }, { t: 'passe' });
    else if (step === 'loups') s = reduce(s, { t: 'loups', target: plan.loups ?? null });
    else if (step === 'sorciere') s = reduce(s, { t: 'sorciere', heal: plan.vie ?? false, poison: plan.mort ?? null });
    else throw new Error('Cupidon non prévu ici');
    if (s === before) throw new Error(`action refusée à l’étape ${step}`);
  }
  return s;
}
/** Vote à main levée contre une personne, puis dépouillement. */
const condemn = (s: State, id: string) => run(s, { t: 'suite' }, { t: 'finDebat' }, { t: 'mainLevee', targets: [id] }, { t: 'suite' });
const deathsOf = (s: State) => s.announce!.deaths.map((d) => `${d.id}:${d.cause}`);

describe('composition', () => {
  test.each(SIZES)('proposition valide et équilibrée à %i joueurs', (n) => {
    const c = suggest(n);
    expect(isValid(c, n)).toBe(true);
    expect(deckOf(c, n)).toHaveLength(n);
    expect(balance(c, n)).toBe('equilibre');
  });
  test('les compositions impossibles sont refusées', () => {
    expect(isValid({ loups: 0, specials: [] }, 8)).toBe(false);
    expect(isValid({ loups: 4, specials: [] }, 8)).toBe(false);
    expect(isValid({ loups: 1, specials: ['voyante', 'voyante'] }, 8)).toBe(false);
    expect(isValid({ loups: 2, specials: [...SPECIALS] }, 7)).toBe(false);
    expect(isValid({ loups: 1, specials: [] }, 5)).toBe(false);
    expect(isValid({ loups: 4, specials: [] }, 17)).toBe(false);
    expect(() => make(6, { loups: 3, specials: [] })).toThrow();
  });
  test('les compositions extrêmes sont signalées', () => {
    expect(balance({ loups: 7, specials: [] }, 16)).toBe('loups');
    expect(balance({ loups: 1, specials: [...SPECIALS] }, 16)).toBe('village');
  });
  test.each(SIZES)('distribution à %i joueurs : chaque carte est donnée une fois', (n) => {
    for (let seed = 0; seed < 30; seed++) {
      const s = make(n, suggest(n), {}, seed);
      expect(Object.values(s.roles).sort()).toEqual(deckOf(suggest(n), n).sort());
      expect(Object.keys(s.roles)).toHaveLength(n);
    }
  });
  test('chacun a sa chance d’être loup', () => {
    const hits: Record<string, number> = {};
    for (let seed = 0; seed < 3000; seed++) {
      const s = make(8, suggest(8), {}, seed);
      for (const p of s.players) if (isWolf(s, p.id)) hits[p.id] = (hits[p.id] ?? 0) + 1;
    }
    expect(Object.keys(hits)).toHaveLength(8);
    for (const h of Object.values(hits)) expect(Math.abs(h - 750)).toBeLessThan(110);
  });
});

describe('nuit', () => {
  test('ordre des appels et rôles absents', () => {
    let s = deal(fixed(['loup', 'garde', 'voyante', 'sorciere', 'villageois', 'villageois', 'villageois', 'villageois']));
    expect(s.steps).toEqual(['garde', 'voyante', 'loups', 'sorciere']);
    s = deal(fixed(['loup', 'chasseur', 'villageois', 'villageois', 'villageois', 'villageois']));
    expect(s.steps).toEqual(['loups']);
  });
  test('la victime des loups meurt à l’aube', () => {
    const s = night(deal(fixed(['loup', 'villageois', 'villageois', 'villageois', 'villageois', 'villageois'])), { loups: 'j3' });
    expect(s.phase).toBe('annonce');
    expect(s.announce).toEqual({ kind: 'aube', deaths: [{ id: 'j3', cause: 'loups' }] });
    expect(run(s, { t: 'suite' }).phase).toBe('debat');
  });
  test('les loups peuvent ne tuer personne, jamais un des leurs', () => {
    const s = deal(fixed(['loup', 'loup', 'villageois', 'villageois', 'villageois', 'villageois']));
    expect(targets(s)).toEqual(['j3', 'j4', 'j5', 'j6']);
    expect(reduce(s, { t: 'loups', target: 'j2' })).toBe(s);
    expect(deathsOf(night(s, { loups: null }))).toEqual([]);
  });
  test('le Garde sauve sa cible, lui compris, mais jamais deux nuits de suite', () => {
    let s = deal(fixed(['loup', 'garde', 'villageois', 'villageois', 'villageois', 'villageois', 'villageois']));
    s = night(s, { garde: 'j2', loups: 'j2' });
    expect(deathsOf(s)).toEqual([]);
    s = condemn(s, 'j7');
    s = run(s, { t: 'suite' });
    expect(s.day).toBe(2);
    expect(targets(s)).not.toContain('j2');
    expect(reduce(s, { t: 'garde', target: 'j2' })).toBe(s);
    s = night(s, { garde: 'j3', loups: 'j2' });
    expect(deathsOf(s)).toEqual(['j2:loups']);
  });
  test('le Garde ne protège pas du poison', () => {
    const s = night(deal(fixed(['loup', 'garde', 'sorciere', 'villageois', 'villageois', 'villageois', 'villageois'])), { garde: 'j5', loups: 'j6', mort: 'j5' });
    expect(deathsOf(s)).toEqual(['j6:loups', 'j5:poison']);
  });
  test('Sorcière : deux potions, une fois chacune, la même nuit si elle veut', () => {
    let s = night(deal(fixed(['loup', 'loup', 'sorciere', 'villageois', 'villageois', 'villageois', 'villageois', 'villageois'])), { loups: 'j3', vie: true, mort: 'j2' });
    expect(deathsOf(s)).toEqual(['j2:poison']);
    expect(s.potions).toEqual({ vie: false, mort: false });
    s = run(condemn(s, 'j8'), { t: 'suite' });
    s = reduce(s, { t: 'loups', target: 'j4' });
    expect(reduce(s, { t: 'sorciere', heal: true, poison: null })).toBe(s);
    expect(reduce(s, { t: 'sorciere', heal: false, poison: 'j5' })).toBe(s);
    expect(deathsOf(reduce(s, { t: 'sorciere', heal: false, poison: null }))).toEqual(['j4:loups']);
  });
  test('Sorcière : pas de potion de vie sans victime, pas de poison sur elle-même ou sur la victime', () => {
    let s = deal(fixed(['loup', 'sorciere', 'villageois', 'villageois', 'villageois', 'villageois']));
    const calm = reduce(s, { t: 'loups', target: null });
    expect(reduce(calm, { t: 'sorciere', heal: true, poison: null })).toBe(calm);
    s = reduce(s, { t: 'loups', target: 'j3' });
    expect(targets(s)).toEqual(['j1', 'j4', 'j5', 'j6']);
  });
  test('Voyante : une seule vision par nuit, refermée avant l’appel suivant', () => {
    let s = deal(fixed(['loup', 'voyante', 'villageois', 'villageois', 'villageois', 'villageois']));
    expect(reduce(s, { t: 'passe' })).toBe(s);
    s = reduce(s, { t: 'voyante', target: 'j1' });
    expect(s.night.vision).toBe('j1');
    expect(currentStep(s)).toBe('voyante');
    expect(reduce(s, { t: 'voyante', target: 'j3' })).toBe(s);
    s = reduce(s, { t: 'passe' });
    expect(s.night.vision).toBeNull();
    expect(currentStep(s)).toBe('loups');
  });
  test('un rôle éliminé est encore appelé, mais ne peut plus agir', () => {
    let s = night(deal(fixed(['loup', 'voyante', 'sorciere', 'villageois', 'villageois', 'villageois', 'villageois', 'villageois'])), { loups: 'j2' });
    s = run(condemn(s, 'j8'), { t: 'suite' });
    expect(s.steps).toEqual(['voyante', 'loups', 'sorciere']);
    expect(isAwake(s, 'voyante')).toBe(false);
    expect(reduce(s, { t: 'voyante', target: 'j1' })).toBe(s);
    expect(currentStep(reduce(s, { t: 'passe' }))).toBe('loups');
  });
});

describe('Cupidon et amoureux', () => {
  const roles: RoleId[] = ['loup', 'cupidon', 'villageois', 'villageois', 'villageois', 'chasseur', 'villageois'];
  const start = (pair: [string, string], r = roles) => letters(reduce(deal(fixed(r)), { t: 'cupidon', pair }));
  test('Cupidon joue d’abord, puis chacun lit sa lettre, puis la nuit commence', () => {
    let s = deal(fixed(roles));
    expect(s.steps).toEqual(['cupidon']);
    expect(reduce(s, { t: 'cupidon', pair: ['j2', 'j2'] })).toBe(s);
    s = reduce(s, { t: 'cupidon', pair: ['j2', 'j3'] });
    expect(s.phase).toBe('lettres');
    expect(currentPlayer(s)).toBe('j1');
    s = letters(s);
    expect(s.phase).toBe('nuit');
    expect(s.steps).toEqual(['loups']);
    expect(s.day).toBe(1);
  });
  test('mort de chagrin, la nuit comme au vote', () => {
    let s = night(start(['j3', 'j4']), { loups: 'j3' });
    expect(deathsOf(s)).toEqual(['j3:loups', 'j4:chagrin']);
    s = condemn(night(start(['j3', 'j4']), { loups: null }), 'j4');
    expect(deathsOf(s)).toEqual(['j4:vote', 'j3:chagrin']);
  });
  test('Chasseur mort de chagrin : il tire quand même', () => {
    let s = night(start(['j3', 'j6']), { loups: 'j3' });
    s = reduce(s, { t: 'suite' });
    expect(s.phase).toBe('chasseur');
    s = run(s, { t: 'tir', target: 'j1' });
    expect(deathsOf(s)).toEqual(['j1:tir']);
    s = reduce(s, { t: 'suite' });
    expect(s.winner).toBe('village');
  });
  test('couple mixte : victoire à deux, contre tous', () => {
    let s = night(start(['j1', 'j3']), { loups: 'j2' });
    expect(mixedLovers(s)).toBe(true);
    s = run(condemn(s, 'j4'), { t: 'suite' });
    s = night(s, { loups: 'j5' });
    s = condemn(s, 'j7');
    s = reduce(s, { t: 'suite' });
    // Il reste le couple et le Chasseur : la partie continue.
    expect(s.phase).toBe('nuit');
    s = night(s, { loups: 'j6' });
    s = run(s, { t: 'suite' });
    expect(s.phase).toBe('chasseur');
    // Le tir du Chasseur brise le couple : plus personne.
    const shot = run(s, { t: 'tir', target: 'j3' });
    expect(deathsOf(shot)).toEqual(['j3:tir', 'j1:chagrin']);
    expect(reduce(shot, { t: 'suite' }).winner).toBe('personne');
  });
  test('couple mixte seul en vie : les amoureux gagnent', () => {
    const s = start(['j1', 'j3']);
    expect(victory({ ...s, dead: ['j2', 'j4', 'j5', 'j6', 'j7'] })).toBe('amoureux');
    expect(victory({ ...s, dead: ['j2', 'j4', 'j5', 'j6'] })).toBeNull();
  });
  test('couple du même camp : on gagne avec son camp', () => {
    const s = start(['j3', 'j4']);
    expect(victory({ ...s, dead: ['j1'] })).toBe('village');
    expect(victory({ ...s, dead: ['j2', 'j3', 'j4', 'j5', 'j6'] })).toBe('loups');
  });
});

describe('Chasseur', () => {
  const roles: RoleId[] = ['loup', 'loup', 'chasseur', 'villageois', 'villageois', 'villageois', 'villageois'];
  test('tué la nuit, il tire avant le débat', () => {
    let s = run(night(deal(fixed(roles)), { loups: 'j3' }), { t: 'suite' });
    expect(s.phase).toBe('chasseur');
    expect(targets(s)).not.toContain('j3');
    expect(reduce(s, { t: 'tir', target: 'j3' })).toBe(s);
    s = run(s, { t: 'tir', target: 'j1' }, { t: 'suite' });
    expect(s.phase).toBe('debat');
    expect(s.dead).toEqual(['j3', 'j1']);
  });
  test('éliminé au vote, il tire puis la nuit tombe', () => {
    let s = condemn(night(deal(fixed(roles)), { loups: null }), 'j3');
    s = run(s, { t: 'suite' }, { t: 'tir', target: 'j4' }, { t: 'suite' });
    expect(s.phase).toBe('nuit');
    expect(s.day).toBe(2);
  });
  test('son tir peut faire gagner le village au dernier moment', () => {
    let s = deal(fixed(['loup', 'chasseur', 'villageois', 'villageois', 'villageois', 'villageois']));
    s = { ...s, dead: ['j3', 'j4', 'j5', 'j6'] };
    expect(victory(s)).toBeNull();
    s = run(night(s, { loups: 'j2' }), { t: 'suite' }, { t: 'tir', target: 'j1' }, { t: 'suite' });
    expect(s.winner).toBe('personne');
  });
});

describe('vote et égalités', () => {
  const day = (o: Partial<Options> = {}) => run(night(deal(fixed(['loup', 'villageois', 'villageois', 'villageois', 'villageois', 'villageois', 'villageois'], o)), { loups: 'j7' }), { t: 'suite' }, { t: 'finDebat' });
  const ballots = (s: State, votes: (string | null)[]) => votes.reduce((x, target) => reduce(x, { t: 'vote', target }), s);
  test('vote secret : majorité relative', () => {
    let s = ballots(day({ voteMode: 'secret' }), ['j2', 'j1', 'j1', 'j2', 'j1', null]);
    expect(s.phase).toBe('depouillement');
    expect(s.leaders).toEqual(['j1']);
    s = run(s, { t: 'suite' }, { t: 'suite' });
    expect(s.winner).toBe('village');
  });
  test('on ne vote ni pour soi, ni pour un mort', () => {
    const s = day({ voteMode: 'secret' });
    expect(currentPlayer(s)).toBe('j1');
    expect(reduce(s, { t: 'vote', target: 'j1' })).toBe(s);
    expect(reduce(s, { t: 'vote', target: 'j7' })).toBe(s);
  });
  test('égalité : second tour limité, puis personne si elle se répète', () => {
    let s = ballots(day({ voteMode: 'secret' }), ['j2', 'j1', 'j1', 'j2', null, null]);
    expect(s.leaders.sort()).toEqual(['j1', 'j2']);
    s = reduce(s, { t: 'suite' });
    expect(s.phase).toBe('vote');
    expect(candidates(s).sort()).toEqual(['j1', 'j2']);
    expect(reduce(s, { t: 'vote', target: 'j4' })).toBe(s);
    s = ballots(s, ['j2', 'j1', 'j1', 'j2', null, null]);
    s = reduce(s, { t: 'suite' });
    expect(s.announce).toEqual({ kind: 'vote', deaths: [] });
    s = reduce(s, { t: 'suite' });
    expect(s.phase).toBe('nuit');
    expect(s.day).toBe(2);
  });
  test('vote blanc général : personne n’est éliminé, sans second tour', () => {
    const s = reduce(ballots(day({ voteMode: 'secret' }), [null, null, null, null, null, null]), { t: 'suite' });
    expect(s.phase).toBe('annonce');
    expect(s.announce!.deaths).toEqual([]);
  });
  test('main levée : une personne, une égalité ou personne', () => {
    const s = day();
    expect(run(s, { t: 'mainLevee', targets: ['j1'] }, { t: 'suite' }).announce!.deaths).toEqual([{ id: 'j1', cause: 'vote' }]);
    const tie = run(s, { t: 'mainLevee', targets: ['j1', 'j2'] }, { t: 'suite' });
    expect(tie.runoff).toEqual(['j1', 'j2']);
    expect(reduce(tie, { t: 'mainLevee', targets: ['j3'] })).toBe(tie);
    expect(run(tie, { t: 'mainLevee', targets: [] }, { t: 'suite' }).announce!.deaths).toEqual([]);
    expect(reduce(s, { t: 'mainLevee', targets: ['j7'] })).toBe(s);
  });
  test('le temps écoulé ouvre le vote', () => {
    let s = run(night(deal(fixed(['loup', 'villageois', 'villageois', 'villageois', 'villageois', 'villageois'], { debateSeconds: 120 })), { loups: null }), { t: 'suite' });
    for (let i = 0; i < 119; i++) s = reduce(s, { t: 'tick' });
    expect(s.phase).toBe('debat');
    s = reduce(s, { t: 'tick' });
    expect(s.phase).toBe('vote');
  });
});

describe('conditions de victoire', () => {
  const base = deal(fixed(['loup', 'loup', 'sorciere', 'chasseur', 'garde', 'villageois', 'villageois', 'villageois']));
  test('plus de loups : le village gagne', () => expect(victory({ ...base, dead: ['j1', 'j2'] })).toBe('village'));
  test('plus que des loups : les loups gagnent', () => expect(victory({ ...base, dead: ['j3', 'j4', 'j5', 'j6', 'j7', 'j8'] })).toBe('loups'));
  test('parité sans recours : les loups gagnent', () => expect(victory({ ...base, dead: ['j3', 'j4', 'j5', 'j6'] })).toBe('loups'));
  test('parité avec le Chasseur : on continue', () => expect(victory({ ...base, dead: ['j3', 'j5', 'j6', 'j7'] })).toBeNull());
  test('parité avec une Sorcière : tout dépend de son poison', () => {
    const s = { ...base, dead: ['j4', 'j5', 'j6', 'j7'] };
    expect(victory(s)).toBeNull();
    expect(victory({ ...s, potions: { vie: true, mort: false } })).toBe('loups');
  });
  test('tout le monde est mort : personne ne gagne', () => expect(victory({ ...base, dead: base.players.map((p) => p.id) })).toBe('personne'));
});

function randomAction(s: State, rng: Rng): Action {
  const step = currentStep(s);
  switch (s.phase) {
    case 'distribution': case 'lettres': return { t: 'vu' };
    case 'annonce': case 'depouillement': return { t: 'suite' };
    case 'chasseur': return { t: 'tir', target: pick(rng, targets(s)) };
    case 'debat': return rng() < 0.5 ? { t: 'finDebat' } : { t: 'tick' };
    case 'vote': {
      if (s.options.voteMode === 'secret') return { t: 'vote', target: rng() < 0.1 ? null : pick(rng, candidates(s, currentPlayer(s)!)) };
      return { t: 'mainLevee', targets: sample(rng, candidates(s), pick(rng, [0, 1, 1, 1, 2])) };
    }
    case 'nuit':
      if (!isAwake(s, step!)) return { t: 'passe' };
      if (step === 'cupidon') return { t: 'cupidon', pair: sample(rng, targets(s), 2) as [string, string] };
      if (step === 'voyante') return s.night.vision ? { t: 'passe' } : { t: 'voyante', target: pick(rng, targets(s)) };
      if (step === 'garde') return { t: 'garde', target: pick(rng, targets(s)) };
      if (step === 'loups') return { t: 'loups', target: rng() < 0.05 || targets(s).length === 0 ? null : pick(rng, targets(s)) };
      return {
        t: 'sorciere', heal: s.potions.vie && s.night.proie !== null && rng() < 0.4,
        poison: s.potions.mort && targets(s).length > 0 && rng() < 0.3 ? pick(rng, targets(s)) : null,
      };
    default: throw new Error('partie finie');
  }
}

test('3 000 parties au hasard : toujours une fin cohérente, et une reprise fidèle à chaque étape', () => {
  const winners: Record<string, number> = {};
  for (let seed = 0; seed < 3000; seed++) {
    const rng = seeded(seed);
    const n = int(rng, 6, 16);
    const specials = sample(rng, SPECIALS, int(rng, 0, Math.min(6, n - 1)));
    const loups = int(rng, 1, Math.min(maxWolves(n), n - specials.length));
    const composition = { loups, specials };
    expect(villagers(composition, n)).toBeGreaterThanOrEqual(0);
    let s = make(n, composition, { voteMode: seed % 2 ? 'secret' : 'leve' }, seed);
    let steps = 0;
    while (!engine.isFinished(s)) {
      const next = reduce(s, randomAction(s, rng));
      if (next === s) throw new Error(`blocage en ${s.phase} (graine ${seed})`);
      expect(next.dead.length).toBeGreaterThanOrEqual(s.dead.length);
      if (seed % 100 === 0) {
        const back = unpackSession(engine, JSON.parse(JSON.stringify(packSession(engine.version, next))));
        expect(back).toEqual(engine.isFinished(next) ? null : next);
      }
      s = next;
      if (++steps > 4000) throw new Error(`partie sans fin (graine ${seed})`);
    }
    expect(new Set(s.dead).size).toBe(s.dead.length);
    expect(s.log.map((l) => l.id)).toEqual(s.dead);
    const left = alive(s);
    const w = s.winner!;
    winners[w] = (winners[w] ?? 0) + 1;
    if (w === 'personne') expect(left).toHaveLength(0);
    if (w === 'village') expect(left.length > 0 && left.every((id) => !isWolf(s, id))).toBe(true);
    if (w === 'loups') expect(left.filter((id) => isWolf(s, id)).length).toBeGreaterThanOrEqual(left.length / 2);
    if (w === 'amoureux') expect(left.sort()).toEqual([...s.lovers!].sort());
    // Les amoureux vivent ou meurent ensemble.
    if (s.lovers) expect(s.dead.includes(s.lovers[0])).toBe(s.dead.includes(s.lovers[1]));
  }
  for (const w of ['village', 'loups', 'amoureux', 'personne']) expect(winners[w] ?? 0).toBeGreaterThan(5);
});

test('chaque rôle unique a un seul porteur', () => {
  const s = make(12);
  for (const r of SPECIALS) expect(holder(s, r)).not.toBeNull();
});
