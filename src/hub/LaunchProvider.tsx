import { router } from 'expo-router';
import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import type { ImageSlot } from '@/assets/images';
import { audio } from '@/core/audio/engine';
import { LaunchContext, type LaunchApi, type Rect } from '@/core/shell/launch';
import { ArtSlot } from '@/core/ui/ArtSlot';
import { useReduced } from '@/core/ui/motion';
import { findGame } from '@/games/registry';
import { useScreen } from '@/core/ui/useScreen';
import { hubSounds } from './sounds';

const GROW_MS = 460;
const SHRINK_MS = 400;
const VEIL_MS = 240;

/**
 * L'affiche touchée s'agrandit jusqu'à remplir l'écran, le jeu se monte derrière elle, puis elle s'efface.
 * Au retour, le chemin inverse la replie dans la grille.
 */
export function LaunchProvider({ children }: { children: ReactNode }) {
  const { width, height } = useScreen();
  const reduced = useReduced();
  const [flying, setFlying] = useState<string | null>(null);
  const origin = useRef<Rect | null>(null);
  const busy = useRef(false);
  const current = useRef<string | null>(null);
  const t = useSharedValue(0);
  const veil = useSharedValue(1);
  const from = useSharedValue<Rect>({ x: 0, y: 0, width: 1, height: 1 });

  const open = useCallback<LaunchApi['open']>(
    (id, rect) => {
      if (busy.current) return;
      busy.current = true;
      current.current = id;
      origin.current = rect;
      from.set(rect ?? { x: width * 0.2, y: height * 0.3, width: width * 0.6, height: height * 0.4 });
      t.set(reduced ? 1 : 0);
      veil.set(reduced ? 0 : 1);
      setFlying(id);
      audio.play(hubSounds.open, 0.8);
      if (reduced) veil.set(withTiming(1, { duration: 140 }));
      else t.set(withTiming(1, { duration: GROW_MS, easing: Easing.bezier(0.5, 0, 0.1, 1) }));
      setTimeout(() => router.push({ pathname: '/jeu/[id]', params: { id } }), reduced ? 160 : GROW_MS + 20);
    },
    [from, height, reduced, t, veil, width],
  );

  const arrived = useCallback(() => {
    if (!busy.current) return;
    veil.set(withTiming(0, { duration: VEIL_MS }));
    setTimeout(() => {
      setFlying(null);
      busy.current = false;
    }, VEIL_MS + 30);
  }, [veil]);

  const close = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    const id = current.current;
    const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));
    audio.play(hubSounds.close, 0.7);
    if (id === null || origin.current === null) {
      goBack();
      busy.current = false;
      return;
    }
    from.set(origin.current);
    t.set(1);
    veil.set(0);
    setFlying(id);
    veil.set(withTiming(1, { duration: 150 }));
    setTimeout(goBack, 170);
    setTimeout(() => {
      if (reduced) veil.set(withTiming(0, { duration: 160 }));
      else t.set(withTiming(0, { duration: SHRINK_MS, easing: Easing.bezier(0.4, 0, 0.1, 1) }));
    }, 260);
    setTimeout(() => {
      setFlying(null);
      busy.current = false;
    }, 260 + (reduced ? 180 : SHRINK_MS + 20));
  }, [from, reduced, t, veil]);

  const api = useMemo(() => ({ open, arrived, close }), [open, arrived, close]);

  const frame = useAnimatedStyle(() => {
    const r = from.value;
    return {
      left: interpolate(t.value, [0, 1], [r.x, 0]),
      top: interpolate(t.value, [0, 1], [r.y, 0]),
      width: interpolate(t.value, [0, 1], [r.width, width]),
      height: interpolate(t.value, [0, 1], [r.height, height]),
      borderRadius: interpolate(t.value, [0, 1], [22, 0]),
      opacity: veil.value,
    };
  });
  // L'illustration est rendue à sa taille finale puis réduite : elle reste nette à l'arrivée.
  const art = useAnimatedStyle(() => {
    const r = from.value;
    const w = interpolate(t.value, [0, 1], [r.width, width]);
    const h = interpolate(t.value, [0, 1], [r.height, height]);
    const scale = Math.max(w / width, h / height);
    return { transform: [{ translateX: (w - width) / 2 }, { translateY: (h - height) / 2 }, { scale }] };
  });

  const game = flying ? findGame(flying) : undefined;
  return (
    <LaunchContext.Provider value={api}>
      {children}
      {game ? (
        <View style={styles.layer}>
          <Animated.View style={[styles.frame, { backgroundColor: game.manifest.background }, frame]}>
            <Animated.View style={[{ width, height }, art]}>
              <ArtSlot slot={`card.${game.manifest.id}` as ImageSlot} style={{ width, height }}>
                <game.Card width={width} height={height} animate={false} />
              </ArtSlot>
            </Animated.View>
          </Animated.View>
        </View>
      ) : null}
    </LaunchContext.Provider>
  );
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, zIndex: 10 },
  frame: { position: 'absolute', overflow: 'hidden' },
});
