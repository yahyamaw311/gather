import { fitTeams, makeTeams, maxTeams, moveToNext, teamsReady, type Teams } from '../teams';
import type { Setup } from './setup';

export interface TeamOptions {
  teams: Teams;
  teamCount: number;
}

export interface TeamSetup {
  teams: Teams;
  max: number;
  setCount: (n: number) => void;
  shuffle: () => void;
  /** Fait passer une personne dans l'équipe suivante. */
  move: (id: string) => void;
  ready: boolean;
}

/** Équipes d'un jeu, accordées au groupe présent et mémorisées avec ses options. */
export function useTeamSetup<O extends TeamOptions>(setup: Setup<O>): TeamSetup {
  const ids = setup.roster.map((p) => p.id);
  const teams = fitTeams(setup.options.teams, ids, setup.options.teamCount);
  const save = (t: Teams) => setup.setOption('teams', t as O['teams']);
  return {
    teams,
    max: maxTeams(ids.length),
    setCount: (n) => {
      setup.setOption('teamCount', n as O['teamCount']);
      save(makeTeams(Math.random, ids, n));
    },
    shuffle: () => save(makeTeams(Math.random, ids, teams.length)),
    move: (id) => save(moveToNext(teams, id)),
    ready: setup.valid && teamsReady(teams),
  };
}
