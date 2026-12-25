import { shuffle, type Rng } from './random';

/** Équipes : listes d'identifiants de joueurs, dans l'ordre de passage. */
export type Teams = string[][];

export const MIN_TEAM = 2;
/** De 2 à 4 équipes d'au moins deux personnes. */
export const maxTeams = (players: number): number => Math.max(2, Math.min(4, Math.floor(players / MIN_TEAM)));

/** Répartition au hasard ; les tailles ne diffèrent jamais de plus d'une personne. */
export function makeTeams(rng: Rng, ids: readonly string[], count: number): Teams {
  const teams: Teams = Array.from({ length: count }, () => []);
  shuffle(rng, [...ids]).forEach((id, i) => teams[i % count]!.push(id));
  return teams;
}

/**
 * Accorde des équipes mémorisées au groupe présent : les absents sortent, les nouveaux rejoignent
 * l'équipe la plus petite, et le nombre d'équipes reste jouable.
 */
export function fitTeams(saved: Teams, ids: readonly string[], count: number): Teams {
  const wanted = Math.max(2, Math.min(count, maxTeams(ids.length)));
  const seen = new Set<string>();
  const teams: Teams = Array.from({ length: wanted }, (_, i) => (saved[i] ?? []).filter((id) => ids.includes(id) && !seen.has(id) && seen.add(id)));
  for (const id of ids) {
    if (seen.has(id)) continue;
    teams.reduce((a, b) => (b.length < a.length ? b : a)).push(id);
  }
  return teams;
}

/** Fait passer une personne dans l'équipe suivante. */
export function moveToNext(teams: Teams, id: string): Teams {
  const from = teams.findIndex((t) => t.includes(id));
  if (from < 0) return teams;
  const to = (from + 1) % teams.length;
  return teams.map((t, i) => (i === from ? t.filter((x) => x !== id) : i === to ? [...t, id] : t));
}
export const teamsReady = (teams: Teams): boolean => teams.length >= 2 && teams.every((t) => t.length >= MIN_TEAM);

/** Indices des équipes en tête. */
export function leaders(scores: readonly number[]): number[] {
  const best = Math.max(...scores);
  return scores.flatMap((s, i) => (s === best ? [i] : []));
}
