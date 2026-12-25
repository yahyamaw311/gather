import * as ScreenOrientation from 'expo-screen-orientation';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets, type EdgeInsets } from 'react-native-safe-area-context';

import { useScreen } from '@/core/ui/useScreen';

export interface Box extends EdgeInsets {
  width: number;
  height: number;
}
const BoxContext = createContext<Box | null>(null);

/** Dimensions utiles de l'écran, dans le sens de lecture : la fenêtre, ou la scène paysage qui l'habille. */
export function useBox(): Box {
  const { width, height } = useScreen();
  const insets = useSafeAreaInsets();
  const box = useContext(BoxContext);
  return box ?? { width, height, ...insets };
}

const lock = (landscape: boolean) => {
  if (Platform.OS === 'web') return;
  const target = landscape ? ScreenOrientation.OrientationLock.LANDSCAPE : ScreenOrientation.OrientationLock.PORTRAIT_UP;
  ScreenOrientation.lockAsync(target).catch(() => undefined);
};

/**
 * Demande le paysage tant que `on` est vrai, après `delayMs` : le temps que la transition masque l'écran.
 * Renvoie true pendant le changement de sens, pour que la transition dure un peu plus longtemps.
 */
export function useLandscapeLock(on: boolean, delayMs: number): boolean {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const turn = setTimeout(() => lock(on), delayMs);
    const done = setTimeout(() => setSettled(on), delayMs + 800);
    return () => {
      clearTimeout(turn);
      clearTimeout(done);
    };
  }, [on, delayMs]);
  useEffect(() => () => lock(false), []);
  return settled !== on;
}

/**
 * Présente son contenu en paysage. Si le système a tourné la fenêtre, il n'y a rien à faire ; sinon
 * (verrouillage de rotation, iOS qui ignore la demande) on tourne le contenu nous-mêmes.
 * `side` : bord du téléphone tourné vers le sol, 1 = droit, -1 = gauche.
 */
export function Landscape({ on = true, side = 1, children }: { on?: boolean; side?: 1 | -1; children: ReactNode }) {
  const { width, height } = useScreen();
  const insets = useSafeAreaInsets();
  const turned = on && width < height;
  const box = useMemo<Box>(() => {
    if (!turned) return { width, height, ...insets };
    return side === 1
      ? { width: height, height: width, left: insets.bottom, right: insets.top, top: insets.left, bottom: insets.right }
      : { width: height, height: width, left: insets.top, right: insets.bottom, top: insets.right, bottom: insets.left };
  }, [turned, side, width, height, insets]);
  return (
    <BoxContext.Provider value={box}>
      <View
        style={turned
          ? { position: 'absolute', width: height, height: width, left: (width - height) / 2, top: (height - width) / 2, transform: [{ rotate: side === 1 ? '-90deg' : '90deg' }] }
          : { flex: 1 }}
      >
        {children}
      </View>
    </BoxContext.Provider>
  );
}
