import { useEffect } from 'react';
import {
  cancelAnimation,
  Easing,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type EasingFunction,
  type EasingFunctionFactory,
  type SharedValue,
} from 'react-native-reanimated';

import { useSettings } from '../settings/store';

type Ease = EasingFunction | EasingFunctionFactory;

/** Animations réduites : réglage de Gather, sinon réglage du téléphone. */
export function useReduced(): boolean {
  const system = useReducedMotion();
  const own = useSettings((s) => s.reducedMotion);
  return own ?? system;
}

interface LoopOptions {
  yoyo?: boolean;
  delay?: number;
  easing?: Ease;
  /** Valeur figée quand les animations sont réduites. */
  rest?: number;
  active?: boolean;
}

/** Valeur qui va de 0 à 1 en boucle. */
export function useLoop(durationMs: number, options: LoopOptions = {}): SharedValue<number> {
  const { yoyo = true, delay = 0, easing, rest = 0, active = true } = options;
  const reduced = useReduced();
  const value = useSharedValue(rest);
  useEffect(() => {
    if (reduced || !active) {
      cancelAnimation(value);
      value.set(withTiming(rest, { duration: 200 }));
      return;
    }
    value.set(0);
    const ease = easing ?? (yoyo ? Easing.inOut(Easing.sin) : Easing.linear);
    value.set(withDelay(delay, withRepeat(withTiming(1, { duration: durationMs, easing: ease }), -1, yoyo)));
    return () => cancelAnimation(value);
    // L'easing est une constante par appel.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, active, durationMs, yoyo, delay, rest]);
  return value;
}

/** Valeur qui va de 0 à 1 une fois, au montage ou quand `key` change. */
export function useEnter(durationMs = 500, delay = 0, easing?: Ease, key?: unknown): SharedValue<number> {
  const reduced = useReduced();
  const value = useSharedValue(0);
  useEffect(() => {
    value.set(0);
    value.set(reduced
      ? withTiming(1, { duration: 120 })
      : withDelay(delay, withTiming(1, { duration: durationMs, easing: easing ?? Easing.out(Easing.cubic) })));
    return () => cancelAnimation(value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, reduced]);
  return value;
}

/** Suit une cible : 1 quand `on`, 0 sinon. */
export function useToggle(on: boolean, durationMs = 220, easing?: Ease): SharedValue<number> {
  const value = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    value.set(withTiming(on ? 1 : 0, { duration: durationMs, easing: easing ?? Easing.out(Easing.quad) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, durationMs]);
  return value;
}

/** Suit une valeur numérique avec une animation. */
export function useFollow(target: number, durationMs = 300, easing?: Ease): SharedValue<number> {
  const value = useSharedValue(target);
  useEffect(() => {
    value.set(withTiming(target, { duration: durationMs, easing: easing ?? Easing.out(Easing.cubic) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, durationMs]);
  return value;
}

/** Impulsion 0 → 1 → 0 à chaque changement de `trigger` (sauf au montage). */
export function usePulse(trigger: number, upMs = 90, downMs = 260): SharedValue<number> {
  const value = useSharedValue(0);
  useEffect(() => {
    if (trigger === 0) return;
    value.set(withSequence(
      withTiming(1, { duration: upMs, easing: Easing.out(Easing.quad) }),
      withTiming(0, { duration: downMs, easing: Easing.inOut(Easing.quad) }),
    ));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger]);
  return value;
}
