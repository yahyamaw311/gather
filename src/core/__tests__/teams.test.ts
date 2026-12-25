import { seeded } from '../random';
import { fitTeams, leaders, makeTeams, maxTeams, moveToNext, teamsReady } from '../teams';

const ids = (n: number) => Array.from({ length: n }, (_, i) => `j${i + 1}`);

test('répartition : tout le monde une fois, tailles équilibrées', () => {
  for (let n = 4; n <= 16; n++) {
    for (let count = 2; count <= maxTeams(n); count++) {
      const teams = makeTeams(seeded(n * count), ids(n), count);
      expect(teams.flat().sort()).toEqual(ids(n).sort());
      const sizes = teams.map((t) => t.length);
      expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
      expect(teamsReady(teams)).toBe(true);
    }
  }
  expect([4, 5, 6, 8, 16].map(maxTeams)).toEqual([2, 2, 3, 4, 4]);
});

test('équipes mémorisées : absents retirés, nouveaux dans la plus petite, choix gardés', () => {
  expect(fitTeams([['j1', 'j2'], ['j3', 'x']], ids(4), 2)).toEqual([['j1', 'j2'], ['j3', 'j4']]);
  expect(fitTeams([], ids(6), 3).map((t) => t.length)).toEqual([2, 2, 2]);
  // Trop d'équipes pour le groupe : personne n'est perdu.
  expect(fitTeams([['j1'], ['j2'], ['j3'], ['j4']], ids(4), 4).flat().sort()).toEqual(ids(4));
  expect(fitTeams([['j1', 'j1'], ['j1']], ids(4), 2).flat().sort()).toEqual(ids(4));
});

test('changer d’équipe', () => {
  const t = moveToNext([['j1', 'j2', 'j5'], ['j3', 'j4']], 'j5');
  expect(t).toEqual([['j1', 'j2'], ['j3', 'j4', 'j5']]);
  expect(moveToNext(t, 'j3')).toEqual([['j1', 'j2', 'j3'], ['j4', 'j5']]);
  expect(teamsReady([['j1'], ['j2', 'j3', 'j4']])).toBe(false);
  expect(leaders([3, 5, 5])).toEqual([1, 2]);
});
