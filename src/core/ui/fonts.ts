import { loadAsync } from 'expo-font';
import { useEffect, useState } from 'react';

const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/**
 * Charge chaque police séparément et réessaie celles qui échouent : une police manquante ne doit pas priver
 * les autres jeux de la leur. Renvoie les noms restés introuvables après la dernière tentative.
 */
export async function loadEach(
  names: string[],
  load: (name: string) => Promise<void>,
  { tries = 4, wait = 400 }: { tries?: number; wait?: number } = {},
): Promise<string[]> {
  let left = names;
  for (let turn = 0; turn < tries && left.length > 0; turn++) {
    if (turn > 0) await pause(wait * turn);
    const results = await Promise.allSettled(left.map(load));
    left = left.filter((_, i) => results[i]!.status === 'rejected');
  }
  return left;
}

/** Vrai quand les polices sont prêtes. S'il en manque malgré tout, l'app s'ouvre avec la police du système. */
export function useAppFonts(fonts: Record<string, number>): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    void loadEach(Object.keys(fonts), (name) => loadAsync({ [name]: fonts[name]! })).then((missing) => {
      if (missing.length > 0) console.warn(`Polices non chargées : ${missing.join(', ')}`);
      if (alive) setReady(true);
    });
    return () => {
      alive = false;
    };
  }, [fonts]);
  return ready;
}
