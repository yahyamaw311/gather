import { useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';

import { useReduced } from './motion';

export interface CoverProps {
  /** 0 → 1 : le rideau se ferme. 1 → 2 : il s'ouvre sur le nouvel écran. */
  p: SharedValue<number>;
}

interface StageProps {
  screenKey: string;
  children: ReactNode;
  /** Transition propre au jeu ; elle doit masquer tout l'écran quand p vaut 1. */
  Cover: ComponentType<CoverProps>;
  coverMs?: number;
  uncoverMs?: number;
  holdMs?: number;
  /** Couleur du fondu quand les animations sont réduites. */
  fadeColor: string;
  onCover?: () => void;
}

/**
 * Change d'écran sous couverture : l'ancien écran reste figé jusqu'à ce qu'il soit entièrement masqué,
 * puis le nouveau est monté derrière. Les touches sont ignorées pendant la transition.
 */
export function Stage({
  screenKey, children, Cover, coverMs = 380, uncoverMs = 420, holdMs = 60, fadeColor, onCover,
}: StageProps) {
  const reduced = useReduced();
  const [shown, setShown] = useState<{ key: string; node: ReactNode }>({ key: screenKey, node: children });
  const [settling, setSettling] = useState(false);
  const busy = settling || shown.key !== screenKey;
  const p = useSharedValue(0);
  const latest = useRef({ key: screenKey, node: children });
  const played = useRef(onCover);

  if (shown.key === screenKey && shown.node !== children) setShown({ key: screenKey, node: children });

  useEffect(() => {
    latest.current = { key: screenKey, node: children };
    played.current = onCover;
  });

  useEffect(() => {
    if (shown.key === screenKey) return;
    const inMs = reduced ? 140 : coverMs;
    const outMs = reduced ? 160 : uncoverMs;
    played.current?.();
    p.set(0);
    p.set(withTiming(1, { duration: inMs, easing: Easing.inOut(Easing.quad) }));
    const swap = setTimeout(() => {
      setSettling(true);
      setShown(latest.current);
      p.set(1);
      p.set(withTiming(2, { duration: outMs, easing: Easing.inOut(Easing.quad) }));
    }, inMs + (reduced ? 0 : holdMs));
    return () => clearTimeout(swap);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screenKey]);

  useEffect(() => {
    if (!settling || shown.key !== screenKey) return;
    const end = setTimeout(() => setSettling(false), (reduced ? 160 : uncoverMs) + 30);
    return () => clearTimeout(end);
  }, [settling, shown.key, screenKey, reduced, uncoverMs]);

  return (
    <View style={styles.fill}>
      <View key={shown.key} style={[styles.fill, busy && styles.locked]}>
        {shown.node}
      </View>
      {busy ? (
        <View style={[StyleSheet.absoluteFill, styles.locked]} testID="transition">
          {reduced ? <Fade p={p} color={fadeColor} /> : <Cover p={p} />}
        </View>
      ) : null}
    </View>
  );
}

function Fade({ p, color }: CoverProps & { color: string }) {
  const style = useAnimatedStyle(() => ({ opacity: p.value <= 1 ? p.value : 2 - p.value }));
  return <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: color }, style]} />;
}

const styles = StyleSheet.create({
  // zIndex : en natif, isole les décors placés à -1 (sur le web, chaque vue le fait d'office).
  fill: { flex: 1, zIndex: 0 },
  locked: { pointerEvents: 'none' },
});
