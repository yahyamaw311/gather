/** Dépouillement : voix par cible et liste des cibles en tête (plusieurs = égalité). */
export function tally(votes: Readonly<Record<string, string | null>>): { counts: Record<string, number>; leaders: string[]; cast: number } {
  const counts: Record<string, number> = {};
  let cast = 0;
  for (const target of Object.values(votes)) {
    if (target === null) continue;
    counts[target] = (counts[target] ?? 0) + 1;
    cast += 1;
  }
  const top = Math.max(0, ...Object.values(counts));
  const leaders = top === 0 ? [] : Object.keys(counts).filter((id) => counts[id] === top);
  return { counts, leaders, cast };
}
