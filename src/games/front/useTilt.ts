import { Accelerometer } from 'expo-sensors';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

import { calibrate, gravity, lowSide, ready, startCalibration, step, type Calibration, type Tilt, type TiltEvent } from './logic/tilt';

/** `calibre` : le téléphone se pose sur le front. `joue` : les gestes comptent. */
export type TiltMode = 'off' | 'calibre' | 'joue';

/**
 * Branche l'accéléromètre sur la détection. Renvoie false si le capteur manque (null : pas encore su) ;
 * les boutons suffisent alors pour jouer.
 * La calibration est gardée quand on passe de « calibre » à « joue ».
 */
export function useTilt(mode: TiltMode, onEvent: (e: Exclude<TiltEvent, null>) => void): boolean | null {
  const [available, setAvailable] = useState<boolean | null>(null);
  const calibration = useRef<Calibration>(startCalibration());
  const tilt = useRef<Tilt | null>(null);
  const handler = useRef(onEvent);
  useEffect(() => {
    handler.current = onEvent;
  });

  useEffect(() => {
    let alive = true;
    (async () => {
      // La version web sert aux essais au bureau : elle se joue aux boutons.
      const ok = Platform.OS !== 'web' && (await Accelerometer.isAvailableAsync().catch(() => false));
      const allowed = ok && (await Accelerometer.requestPermissionsAsync().then((p) => p.granted, () => false));
      if (alive) setAvailable(allowed);
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (mode === 'off' || !available) return;
    if (mode === 'calibre') calibration.current = startCalibration();
    tilt.current = mode === 'joue' ? ready(calibration.current) : null;
    Accelerometer.setUpdateInterval(50);
    const sub = Accelerometer.addListener((m) => {
      const g = gravity(m, Platform.OS);
      if (mode === 'calibre') {
        calibration.current = calibrate(calibration.current, g);
        return;
      }
      if (!tilt.current) return;
      const r = step(tilt.current, g, Date.now());
      tilt.current = r.tilt;
      if (r.event) handler.current(r.event);
    });
    return () => sub.remove();
  }, [mode, available]);

  return available;
}

/** Bord du téléphone tourné vers le sol, pour tourner la scène du bon côté si le système ne le fait pas. */
export function useLowSide(active: boolean): 1 | -1 {
  const [side, setSide] = useState<1 | -1>(1);
  useEffect(() => {
    if (!active || Platform.OS === 'web') return;
    Accelerometer.setUpdateInterval(250);
    let last: 1 | -1 | 0 = 0;
    const sub = Accelerometer.addListener((m) => {
      const now = lowSide(gravity(m, Platform.OS));
      // Deux mesures d'accord avant de basculer.
      if (now !== 0 && now === last) setSide(now);
      last = now;
    });
    return () => sub.remove();
  }, [active]);
  return side;
}
