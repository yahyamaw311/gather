import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, Pressable, type StyleProp, type ViewStyle } from 'react-native';
import { Easing, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';

import { haptic } from '../haptics';

interface HoldSecretProps {
  /**
   * `held` devient vrai seulement pendant l'appui. Le secret ne doit être monté que si `held` est vrai :
   * au relâchement il quitte l'arbre immédiatement, il ne peut donc pas apparaître dans une transition.
   */
  children: (held: boolean, progress: SharedValue<number>) => ReactNode;
  onReveal?: () => void;
  onRelease?: () => void;
  style?: StyleProp<ViewStyle>;
  label: string;
  delayMs?: number;
  silent?: boolean;
  testID?: string;
}

export function HoldSecret({
  children, onReveal, onRelease, style, label, delayMs = 110, silent = false, testID = 'hold-secret',
}: HoldSecretProps) {
  const [held, setHeld] = useState(false);
  const progress = useSharedValue(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isHeld = useRef(false);

  const release = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (!isHeld.current) return;
    isHeld.current = false;
    setHeld(false);
    progress.set(withTiming(0, { duration: 160 }));
    onRelease?.();
  }, [onRelease, progress]);

  const press = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      isHeld.current = true;
      setHeld(true);
      progress.set(withTiming(1, { duration: 320, easing: Easing.out(Easing.cubic) }));
      if (!silent) haptic('medium');
      onReveal?.();
    }, delayMs);
  }, [delayMs, onReveal, progress, silent]);

  useEffect(() => {
    // Appel entrant, centre de contrôle, changement d'app : on cache tout de suite.
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') release();
    });
    return () => {
      sub.remove();
      if (timer.current) clearTimeout(timer.current);
    };
  }, [release]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPressIn={press}
      onPressOut={release}
      pressRetentionOffset={400}
      style={style}
      testID={testID}
    >
      {children(held, progress)}
    </Pressable>
  );
}
