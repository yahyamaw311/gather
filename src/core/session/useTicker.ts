import { useEffect, useRef } from 'react';

import { useAppActive } from './useAppActive';

/**
 * Appelle `onSecond` une fois par seconde réelle tant que `running` est vrai et que l'app est
 * au premier plan. Rattrape les secondes manquées si le fil JavaScript a pris du retard.
 */
export function useTicker(running: boolean, onSecond: () => void): void {
  const active = useAppActive();
  const callback = useRef(onSecond);
  useEffect(() => {
    callback.current = onSecond;
  });
  useEffect(() => {
    if (!running || !active) return;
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
  }, [running, active]);
}
