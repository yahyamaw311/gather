import { useContext, useEffect, useRef } from 'react';

import { CoveredContext } from './covered';
import { useAppActive } from './useAppActive';

/**
 * Appelle `onSecond` une fois par seconde réelle tant que `running` est vrai et que l'app est
 * au premier plan et que ni les règles ni la boîte de sortie ne masquent la partie. Rattrape les secondes manquées si le fil JavaScript a pris du retard.
 */
export function useTicker(running: boolean, onSecond: () => void): void {
  const active = useAppActive();
  const covered = useContext(CoveredContext);
  const callback = useRef(onSecond);
  useEffect(() => {
    callback.current = onSecond;
  });
  useEffect(() => {
    if (!running || !active || covered) return;
    let next = Date.now() + 1000;
    const timer = setInterval(() => {
      const now = Date.now();
      let guard = 0;
      while (now >= next && guard < 5) {
        next += 1000;
        guard += 1;
        callback.current();
      }
      if (now - next > 5000) next = now + 1000;
    }, 100);
    return () => clearInterval(timer);
  }, [running, active, covered]);
}
