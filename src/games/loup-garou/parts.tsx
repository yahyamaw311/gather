import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle } from 'react-native-reanimated';

import type { GameSounds } from '@/core/audio/useGameSounds';
import { haptic } from '@/core/haptics';
import type { Player } from '@/core/players/types';
import { useEnter } from '@/core/ui/motion';
import { Tap } from '@/core/ui/Tap';
import { useScreen } from '@/core/ui/useScreen';
import { CardBack, RoleCard } from './cards';
import type { Action, State } from './logic/engine';
import type { RoleId } from './logic/roles';
import type { sounds as bank } from './sounds';
import { Token } from './ui';

export interface PlayProps {
  state: State;
  dispatch: (a: Action) => void;
  sounds: GameSounds<typeof bank>;
  onQuit: () => void;
  onRules: () => void;
  resumed: boolean;
  /** Une boîte (règles, quitter) recouvre la partie. */
  covered: boolean;
}

export const playerOf = (s: State, id: string): Player => s.players.find((p) => p.id === id)!;
export const nameOf = (s: State, id: string): string => playerOf(s, id).name;

/** Les médaillons autour de la table. */
export function Table({ state, ids, selected, onToggle, silent = false }: { state: State; ids: readonly string[]; selected: readonly string[]; onToggle: (id: string) => void; silent?: boolean }) {
  const { width } = useScreen();
  const cols = ids.length > 9 ? 4 : 3;
  const size = Math.min(84, (Math.min(width, 560) - 36 - (cols - 1) * 8) / cols - 16);
  return (
    <View style={styles.table}>
      {ids.map((id) => (
        <Tap key={id} onPress={() => onToggle(id)} sound={silent ? null : 'tap'} hapticKind={silent ? null : 'select'} role="radio" selected={selected.includes(id)} checked={selected.includes(id)} label={nameOf(state, id)} testID={`pick-${nameOf(state, id)}`}>
          <Token player={playerOf(state, id)} size={size} on={selected.includes(id)} off={selected.length > 0 && !selected.includes(id) && !silent} dark={silent} />
        </Tap>
      ))}
    </View>
  );
}

/** Une carte se retourne devant tout le monde. */
export function FlipCard({ role, width, delay = 600, onFlip }: { role: RoleId; width: number; delay?: number; onFlip?: () => void }) {
  const t = useEnter(760, delay, Easing.inOut(Easing.cubic));
  const back = useAnimatedStyle(() => ({ opacity: t.value < 0.5 ? 1 : 0, transform: [{ perspective: 900 }, { rotateY: `${interpolate(t.value, [0, 1], [0, 180])}deg` }] }));
  const front = useAnimatedStyle(() => ({ opacity: t.value < 0.5 ? 0 : 1, transform: [{ perspective: 900 }, { rotateY: `${interpolate(t.value, [0, 1], [-180, 0])}deg` }] }));
  useEffect(() => {
    if (!onFlip) return;
    const timer = setTimeout(() => {
      onFlip();
      haptic('medium');
    }, delay + 300);
    return () => clearTimeout(timer);
    // Une seule fois, au montage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <View style={{ width, height: width * 1.5 }}>
      <Animated.View style={[StyleSheet.absoluteFill, back]}><CardBack width={width} /></Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, front]}><RoleCard role={role} width={width} /></Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  table: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 4, rowGap: 10 },
});
