import { fold } from '@/hub/filter';
import { pick, seeded } from '@/core/random';
import { packSession, unpackSession } from '@/core/session/session';
import { makeTeams, maxTeams } from '@/core/teams';
import { makePlayers } from '@/testing/players';
import { CARDS, cardOf } from '../content/cards';
import { createGame, currentWord, DEFAULT_OPTIONS, engine, judge, judgeTeam, reduce, roundOf, speaker, teamIndex, type Action, type Result, type State } from '../logic/engine';

const run = (s: State, ...a: Action[]) => a.reduce(reduce, s);
const words = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const duel = (o = {}) => createGame(makePlayers(4), [['j1', 'j2'], ['j3', 'j4']], { ...DEFAULT_OPTIONS, ...o });
const card = (result: Result): Action => ({ t: 'carte', result });

test('trouvé : un point à l’équipe ; BZZT : un point à l’équipe qui surveille ; passer : rien', () => {
  let s = run(duel(), { t: 'go', words }, card('trouve'), card('trouve'), card('buzz'), card('passe'));
  s = run(s, ...Array.from({ length: 60 }, (): Action => ({ t: 'tick' })));
  expect(s.phase).toBe('bilan');
  expect(s.cards.at(-1)).toEqual({ word: 'e', result: null });
  s = reduce(s, { t: 'suite' });
  expect(s.scores).toEqual([2, 1]);
  expect(teamIndex(s)).toBe(1);
});

test('les passes sont limitées, puis rendues au tour suivant', () => {
  let s = run(duel({ passes: 2 }), { t: 'go', words }, card('passe'), card('passe'));
  expect(s.passesLeft).toBe(0);
  expect(reduce(s, card('passe'))).toBe(s);
  expect(currentWord(reduce(s, card('trouve')))).toBe('d');
  s = run(s, ...Array.from({ length: 60 }, (): Action => ({ t: 'tick' })), { t: 'suite' }, { t: 'go', words });
  expect(s.passesLeft).toBe(2);
});

test('le bilan se corrige avant de compter', () => {
  let s = run(duel(), { t: 'go', words: ['a'] }, card('trouve'));
  expect(s.phase).toBe('bilan');
  const seen = [0, 1, 2].map(() => (s = reduce(s, { t: 'corrige', i: 0 })).cards[0]!.result);
  expect(seen).toEqual(['buzz', 'passe', 'trouve']);
});

test('égalité finale : une manche de plus, seulement s’il y a égalité', () => {
  const tie: State = { ...duel(), phase: 'fin', scores: [4, 4], turn: 6 };
  const more = reduce(tie, { t: 'prolonge' });
  expect(more).toMatchObject({ phase: 'pret', extra: 1 });
  expect(roundOf(more)).toBe(4);
  const won: State = { ...tie, scores: [5, 4] };
  expect(reduce(won, { t: 'prolonge' })).toBe(won);
});

test.each([4, 5, 7, 9, 12, 16])('parties complètes au hasard à %i joueurs', (n) => {
  for (let seed = 0; seed < 60; seed++) {
    const rng = seeded(seed * n);
    const players = makePlayers(n);
    const count = 2 + (seed % (maxTeams(n) - 1));
    let s = createGame(players, makeTeams(rng, players.map((p) => p.id), count), { seconds: 45, passes: 2, rounds: 2 + (seed % 3) });
    const turns = s.teams.map(() => 0);
    while (s.phase !== 'fin') {
      const team = teamIndex(s);
      turns[team]!++;
      expect(s.teams[team]).toContain(speaker(s));
      expect(s.teams[judgeTeam(s)]).toContain(judge(s));
      expect(judgeTeam(s)).not.toBe(team);
      const before = s.scores;
      s = reduce(s, { t: 'go', words });
      while (s.phase === 'jeu') s = reduce(s, rng() < 0.6 ? card(pick(rng, ['trouve', 'buzz', 'passe'] as const)) : { t: 'tick' });
      expect(unpackSession(engine, JSON.parse(JSON.stringify(packSession(1, s))))).toEqual(s);
      const gain = s.cards.filter((c) => c.result === 'trouve' || c.result === 'buzz').length;
      s = reduce(s, { t: 'suite' });
      expect(s.scores.reduce((x, y) => x + y, 0)).toBe(before.reduce((x, y) => x + y, 0) + gain);
    }
    expect(new Set(turns)).toEqual(new Set([s.options.rounds]));
  }
});

test('contenu : au moins 250 cartes de 5 mots interdits, sans doublon ni mot vendu d’avance', () => {
  expect(CARDS.length).toBeGreaterThanOrEqual(250);
  const names = CARDS.map((c) => fold(c.word));
  expect(names.filter((w, i) => names.indexOf(w) !== i)).toEqual([]);
  for (const c of CARDS) {
    expect({ w: c.word, n: new Set(c.taboo.map(fold)).size }).toEqual({ w: c.word, n: 5 });
    expect(c.taboo.map(fold)).not.toContain(fold(c.word));
    expect(cardOf(c.word)).toBe(c);
  }
});
