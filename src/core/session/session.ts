import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { readJson, writeJson } from '../storage';

export interface GameEngine<S, A> {
  id: string;
  /** À augmenter quand la forme de l'état change : une vieille sauvegarde est alors ignorée. */
  version: number;
  reduce: (state: S, action: A) => S;
  isFinished: (state: S) => boolean;
}

interface Envelope<S> {
  v: number;
  at: number;
  state: S;
}

export function packSession<S>(version: number, state: S): Envelope<S> {
  return { v: version, at: Date.now(), state };
}

/** Relit une sauvegarde. Renvoie null si elle est absente, d'une autre version ou terminée. */
export function unpackSession<S>(
  engine: Pick<GameEngine<S, unknown>, 'version' | 'isFinished'>,
  raw: Envelope<S> | null,
): S | null {
  if (!raw || raw.v !== engine.version || !raw.state) return null;
  try {
    return engine.isFinished(raw.state) ? null : raw.state;
  } catch {
    return null;
  }
}

export interface Session<S, A> {
  loading: boolean;
  /** Partie affichée, ou null si on est au menu. */
  state: S | null;
  /** Une partie inachevée attend d'être reprise. */
  canResume: boolean;
  /** Vrai juste après une reprise : les minuteries démarrent en pause. */
  resumed: boolean;
  start: (state: S) => void;
  dispatch: (action: A) => void;
  resume: () => void;
  /** Retour au menu en gardant la partie. */
  suspend: () => void;
  /** Efface la partie. */
  clear: () => void;
}

export function useGameSession<S, A>(engine: GameEngine<S, A>): Session<S, A> {
  const key = `session/${engine.id}`;
  const [loading, setLoading] = useState(true);
  const [state, setState] = useState<S | null>(null);
  const [parked, setParked] = useState<S | null>(null);
  const [resumed, setResumed] = useState(false);
  const live = useRef<S | null>(null);

  useEffect(() => {
    let alive = true;
    readJson<Envelope<S>>(key).then((raw) => {
      if (!alive) return;
      setParked(unpackSession(engine, raw));
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [engine, key]);

  const commit = useCallback(
    (next: S | null) => {
      live.current = next;
      setState(next);
      const keep = next !== null && !engine.isFinished(next);
      void writeJson(key, keep ? packSession(engine.version, next) : null);
    },
    [engine, key],
  );

  const start = useCallback(
    (next: S) => {
      setResumed(false);
      setParked(null);
      commit(next);
    },
    [commit],
  );

  const dispatch = useCallback(
    (action: A) => {
      if (live.current === null) return;
      const next = engine.reduce(live.current, action);
      setResumed(false);
      if (next !== live.current) commit(next);
    },
    [commit, engine],
  );

  const resume = useCallback(() => {
    if (!parked) return;
    setResumed(true);
    setParked(null);
    commit(parked);
  }, [commit, parked]);

  const suspend = useCallback(() => {
    const current = live.current;
    setParked(current !== null && !engine.isFinished(current) ? current : null);
    live.current = null;
    setState(null);
  }, [engine]);

  const clear = useCallback(() => {
    setParked(null);
    commit(null);
  }, [commit]);

  return useMemo(
    () => ({ loading, state, canResume: parked !== null, resumed, start, dispatch, resume, suspend, clear }),
    [loading, state, parked, resumed, start, dispatch, resume, suspend, clear],
  );
}
