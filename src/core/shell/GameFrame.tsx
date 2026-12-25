import type { ComponentType, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { CoveredContext } from '../session/covered';
import { TapSoundContext } from '../ui/sound-context';
import { Stage, type CoverProps } from '../ui/Stage';
import type { GameShell } from './useGameShell';

interface GameFrameProps {
  shell: GameShell;
  tapSound: (name?: string) => void;
  screenKey: string;
  children: ReactNode;
  Cover: ComponentType<CoverProps>;
  fadeColor: string;
  coverMs?: number;
  uncoverMs?: number;
  holdMs?: number;
  onCover?: () => void;
  /** Règles du jeu, affichées par-dessus la partie. */
  rules: ReactNode;
  /** Boîte « quitter la partie ? » au style du jeu. */
  quit: ReactNode;
}

/** Cadre commun : scène avec transition, règles et sortie. Aucune apparence imposée. */
export function GameFrame({ shell, tapSound, rules, quit, children, ...stage }: GameFrameProps) {
  const covered = shell.rulesOpen || shell.quitting;
  return (
    <TapSoundContext.Provider value={tapSound}>
      <View
        style={styles.fill}
        accessibilityElementsHidden={covered}
        importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'}
      >
        <CoveredContext.Provider value={covered}><Stage {...stage}>{children}</Stage></CoveredContext.Provider>
      </View>
      {shell.rulesOpen ? (
        <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(140)} style={styles.over} accessibilityViewIsModal>
          {rules}
        </Animated.View>
      ) : null}
      {shell.quitting ? (
        <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(120)} style={styles.over} accessibilityViewIsModal>
          {quit}
        </Animated.View>
      ) : null}
    </TapSoundContext.Provider>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  over: { ...StyleSheet.absoluteFill, zIndex: 5 },
});
