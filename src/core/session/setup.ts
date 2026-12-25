import { useCallback, useEffect, useMemo, useState } from 'react';

import { usePlayers } from '../players/store';
import type { Player } from '../players/types';
import { readJson, writeJson } from '../storage';

interface StoredSetup<O> {
  options: O;
  excluded: string[];
}

export interface Setup<O> {
  ready: boolean;
  options: O;
  setOption: <K extends keyof O>(key: K, value: O[K]) => void;
  /** Tout le groupe enregistré, dans l'ordre de la table. */
  group: Player[];
  /** Joueurs retenus pour cette partie. */
  roster: Player[];
  isIn: (id: string) => boolean;
  toggle: (id: string) => void;
  count: number;
  missing: number;
  tooMany: number;
  valid: boolean;
}

/** Options et participants d'un jeu, mémorisés d'une partie à l'autre. */
export function useSetup<O extends object>(gameId: string, defaults: O, min: number, max: number): Setup<O> {
  const group = usePlayers((s) => s.players);
  const [ready, setReady] = useState(false);
  const [options, setOptions] = useState<O>(defaults);
  const [excluded, setExcluded] = useState<string[]>([]);
  const key = `setup/${gameId}`;

  useEffect(() => {
    let alive = true;
    readJson<StoredSetup<O>>(key).then((stored) => {
      if (!alive) return;
      if (stored) {
        setOptions({ ...defaults, ...stored.options });
        setExcluded(Array.isArray(stored.excluded) ? stored.excluded : []);
      }
      setReady(true);
    });
    return () => {
      alive = false;
    };
    // Les valeurs par défaut sont des constantes de module.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (ready) void writeJson(key, { options, excluded } satisfies StoredSetup<O>);
  }, [ready, key, options, excluded]);

  const setOption = useCallback(<K extends keyof O>(k: K, value: O[K]) => {
    setOptions((o) => ({ ...o, [k]: value }));
  }, []);
  const toggle = useCallback((id: string) => {
    setExcluded((e) => (e.includes(id) ? e.filter((x) => x !== id) : [...e, id]));
  }, []);

  return useMemo(() => {
    const roster = group.filter((p) => !excluded.includes(p.id));
    const count = roster.length;
    return {
      ready,
      options,
      setOption,
      group,
      roster,
      isIn: (id) => !excluded.includes(id),
      toggle,
      count,
      missing: Math.max(0, min - count),
      tooMany: Math.max(0, count - max),
      valid: count >= min && count <= max,
    };
  }, [ready, options, setOption, group, excluded, toggle, min, max]);
}
