import { drawNext } from '@/core/cards/custom';
import { LEVELS } from '@/core/cards/levels';
import { seeded } from '@/core/random';
import { packSession, unpackSession } from '@/core/session/session';
import { fold } from '@/hub/filter';
import { makePlayers } from '@/testing/players';
import { CARDS, poolFor } from '../content/cards';
import { createGame, DEFAULT_OPTIONS, engine, inPlay, ranking, reader, reduce, winners, wisest, type Action, type State } from '../logic/engine';

const c = (id: string) => ({ id, text: id });
const next = (...who: string[]): Action => ({ t: 'suivante', who, next: c(`n${Math.random()}`) });
const run = (s: State, ...a: Action[]) => a.reduce(reduce, s);
const three = (o = {}) => createGame(makePlayers(3), { ...DEFAULT_OPTIONS, ...o }, c('0'));

test('vies : une noix par aveu, chute annoncée, dernière personne gagnante', () => {
  let s = run(three({ lives: 2 }), next('j1', 'j1'), next('j1', 'j2'));
  expect(s.scores).toEqual({ j1: 0, j2: 1, j3: 2 });
  expect(s).toMatchObject({ phase: 'plouf', out: [['j1']] });
  s = run(s, { t: 'continue' }, next('j1', 'j2'), { t: 'continue' });
  expect(s.phase).toBe('fin');
  expect(s.scores.j1).toBe(0);
  expect(winners(s)).toEqual(['j3']);
  expect(ranking(s)).toEqual([{ id: 'j3', rank: 1 }, { id: 'j2', rank: 2 }, { id: 'j1', rank: 3 }]);
});

test('dernières chutes sur la même carte : victoire partagée', () => {
  const s = run(three({ lives: 1 }), next('j2'), { t: 'continue' }, next('j1', 'j3'), { t: 'continue' });
  expect(s.phase).toBe('fin');
  expect(winners(s)).toEqual(['j1', 'j3']);
  expect(ranking(s).map((r) => r.rank)).toEqual([1, 1, 3]);
});

test('points : les plus aventureux gagnent, les plus sages sont salués', () => {
  const s = run(three({ mode: 'points', cards: 3 }), next('j1', 'j2'), next('j1'), next('j1', 'j2'));
  expect(s.phase).toBe('fin');
  expect(winners(s)).toEqual(['j1']);
  expect(wisest(s)).toEqual(['j3']);
  expect(wisest(run(three({ mode: 'points', cards: 1 }), next()))).toEqual([]);
});

test('sauter ne compte pas ; annuler rend la carte, les noix et les personnes sorties', () => {
  const s = three({ lives: 1 });
  const skipped = reduce(s, { t: 'saute', next: c('b') });
  expect(skipped).toMatchObject({ count: 0, turn: 1, card: { id: 'b' }, scores: s.scores });
  const fell = reduce(s, next('j2'));
  expect(fell.phase).toBe('plouf');
  const back = reduce(fell, { t: 'annule' });
  expect(back).toMatchObject({ phase: 'carte', card: { id: '0' }, out: [], scores: s.scores, turn: 0, undo: null });
  expect(reduce(back, { t: 'annule' })).toBe(back);
});

test('la lecture passe de main en main, sans les personnes sorties', () => {
  let s = three({ lives: 1 });
  expect(reader(s).id).toBe('j1');
  s = run(s, next('j2'), { t: 'continue' });
  expect(inPlay(s).map((p) => p.id)).toEqual(['j1', 'j3']);
  expect(['j1', 'j3']).toContain(reader(s).id);
});

test.each([3, 4, 7, 12, 16])('parties complètes au hasard à %i personnes', (n) => {
  for (let seed = 0; seed < 40; seed++) {
    const rng = seeded(seed * 13 + n);
    const level = LEVELS[seed % 3]!;
    const mode = seed % 2 ? 'vies' : 'points';
    const pool = poolFor(level);
    let s = createGame(makePlayers(n), { level, mode, lives: 3 + (seed % 3) * 2, cards: 15 + (seed % 3) * 10, custom: true }, drawNext(rng, pool, [], [], []));
    let guard = 0;
    while (s.phase !== 'fin') {
      if (++guard > 400) throw new Error('partie sans fin');
      if (s.phase === 'plouf') { s = reduce(s, rng() < 0.1 ? { t: 'annule' } : { t: 'continue' }); continue; }
      const card = drawNext(rng, pool, [], s.used, []);
      s = rng() < 0.1 ? reduce(s, { t: 'saute', next: card }) : reduce(s, { t: 'suivante', who: s.players.filter(() => rng() < 0.35).map((p) => p.id), next: card });
      if (s.phase !== 'fin') expect(unpackSession(engine, JSON.parse(JSON.stringify(packSession(1, s))))).toEqual(s);
      expect(Math.min(...Object.values(s.scores))).toBeGreaterThanOrEqual(0);
    }
    expect(winners(s).length).toBeGreaterThan(0);
    expect(ranking(s)).toHaveLength(n);
    if (mode === 'points') expect(s.count).toBe(s.options.cards);
  }
});

test('contenu : au moins 250 cartes sans doublon', () => {
  expect(CARDS.length).toBeGreaterThanOrEqual(250);
  const texts = CARDS.map((x) => fold(x.text));
  expect(texts.filter((t, i) => texts.indexOf(t) !== i)).toEqual([]);
  expect(CARDS.every((x) => !/^je /i.test(x.text) && !x.text.endsWith('.'))).toBe(true);
});
