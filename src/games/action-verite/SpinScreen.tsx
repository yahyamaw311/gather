import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { Easing, useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue, withTiming, ZoomIn, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { haptic } from '@/core/haptics';
import type { Player } from '@/core/players/types';
import { Enter } from '@/core/ui/Enter';
import { useReduced } from '@/core/ui/motion';
import { fitFont, Txt } from '@/core/ui/Txt';
import { useScreen } from '@/core/ui/useScreen';
import { Bottle, Lantern, Table } from './art';
import { drawPerson, hour, night } from './logic/engine';
import { angleAt, duration, flick, launch, pointed, restAngle, seatAngle } from './logic/spin';
import type { PlayProps } from './screens';
import { S } from './strings';
import { T } from './theme';
import { Face, H, P, Page, Pill } from './ui';

function Seat({ player, index, count, radius, center, size, at, named }: { player: Player; index: number; count: number; radius: number; center: number; size: number; at: SharedValue<number>; named: boolean }) {
  const a = seatAngle(index, count);
  const glow = useAnimatedStyle(() => ({ transform: [{ scale: withTiming(at.value === index ? 1.22 : 1, { duration: 110 }) }] }));
  const ring = useAnimatedStyle(() => ({ opacity: at.value === index ? 1 : 0 }));
  return (
    <Animated.View style={[{ position: 'absolute', left: center + Math.sin(a) * radius - size / 2, top: center - Math.cos(a) * radius - size / 2, width: size, alignItems: 'center' }, glow]}>
      <Animated.View style={[{ position: 'absolute', left: -7, top: -7, width: size + 14, height: size + 14, borderRadius: size, backgroundColor: T.gold }, ring]} />
      <Face player={player} size={size} />
      {named ? <Txt numberOfLines={1} style={styles.name}>{player.name}</Txt> : null}
    </Animated.View>
  );
}

/** Le cercle : la bouteille (ou les lampions) désigne la prochaine personne. */
export function SpinScreen({ state, dispatch, sounds, onQuit, onRules }: PlayProps) {
  const { width, height } = useScreen();
  const reduced = useReduced();
  const bottle = state.options.draw === 'bouteille';
  const n = state.players.length;
  const board = Math.min(width - 12, height * 0.52, 520);
  const face = n > 12 ? 42 : n > 8 ? 50 : 58;
  const radius = board / 2 - face / 2 - 10;
  const table = (radius - face / 2 - 8) * 2;

  const angle = useSharedValue(state.angle);
  const from = useSharedValue(state.angle);
  const speed = useSharedValue(0);
  const time = useSharedValue(0);
  const moving = useSharedValue(false);
  const lastFinger = useSharedValue(0);
  const [phase, setPhase] = useState<'attente' | 'tourne' | 'choisi'>('attente');
  const [soft, setSoft] = useState(false);
  const [chosen, setChosen] = useState<Player | null>(null);
  const now = useDerivedValue(() => (moving.value ? angleAt({ from: from.value, speed: speed.value }, time.value) : angle.value));
  const at = useDerivedValue(() => (phase === 'attente' ? -1 : pointed(now.value, n)));
  const spinStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${now.value}rad` }] }));

  const lastTick = useRef(0);
  const tick = useCallback(() => {
    const t = Date.now();
    if (t - lastTick.current < 85) return;
    lastTick.current = t;
    sounds.play('tick', 0.35);
    haptic('select');
  }, [sounds]);
  useAnimatedReaction(() => at.value, (seat, before) => {
    if (before !== null && before >= 0 && seat >= 0 && seat !== before) scheduleOnRN(tick);
  });

  const land = useCallback((player: Player) => {
    setChosen(player);
    setPhase('choisi');
    sounds.play('clink');
    haptic('heavy');
  }, [sounds]);
  useEffect(() => {
    if (!chosen) return;
    const timer = setTimeout(() => dispatch({ t: 'designe', id: chosen.id, angle: angle.value % (Math.PI * 2) }), 1100);
    return () => clearTimeout(timer);
  }, [angle, chosen, dispatch]);

  const release = useCallback((raw: number) => {
    if (Math.abs(raw) < 2.2) { setSoft(true); return; }
    setSoft(false);
    const spin = { from: angle.value, speed: launch(raw, Math.random()) };
    const end = restAngle(spin);
    const seconds = duration(spin.speed);
    from.set(spin.from);
    speed.set(spin.speed);
    time.set(0);
    moving.set(true);
    setPhase('tourne');
    sounds.play('spin');
    const winner = state.players[pointed(end, n)]!;
    time.set(withTiming(seconds, { duration: reduced ? 450 : seconds * 1000, easing: Easing.linear }, (ok) => {
      if (!ok) return;
      angle.set(end);
      moving.set(false);
      scheduleOnRN(land, winner);
    }));
  }, [angle, from, land, moving, n, reduced, sounds, speed, state.players, time]);

  const lanterns = () => {
    const id = drawPerson(Math.random, state, state.last);
    const index = state.players.findIndex((p) => p.id === id);
    const turn = Math.PI * 2;
    const start = ((angle.value % turn) + turn) % turn;
    const end = start + turn * (reduced ? 0 : 3) + ((seatAngle(index, n) - start + turn) % turn);
    angle.set(start);
    setPhase('tourne');
    sounds.play('spin', 0.6);
    angle.set(withTiming(end, { duration: reduced ? 450 : 2600, easing: Easing.out(Easing.cubic) }, (ok) => {
      if (ok) scheduleOnRN(land, state.players[index]!);
    }));
  };

  const pan = usePanGesture({
    enabled: bottle && phase === 'attente',
    minDistance: 4,
    onActivate: (e) => {
      'worklet';
      lastFinger.set(Math.atan2(e.x - board / 2, board / 2 - e.y));
    },
    onUpdate: (e) => {
      'worklet';
      // La bouteille suit le doigt tant qu'il la tient.
      const finger = Math.atan2(e.x - board / 2, board / 2 - e.y);
      let step = finger - lastFinger.value;
      if (step > Math.PI) step -= Math.PI * 2;
      if (step < -Math.PI) step += Math.PI * 2;
      lastFinger.set(finger);
      angle.set(angle.value + step);
    },
    onDeactivate: (e) => {
      'worklet';
      scheduleOnRN(release, flick(e.x - board / 2, e.y - board / 2, e.velocityX, e.velocityY));
    },
  });

  return (
    <Page
      title={hour(state)} sub={S.turn(state.turn + 1, state.options.turns)} onQuit={onQuit} onRules={onRules} p={night(state)} scroll={false}
      foot={<Pill label={bottle ? S.spin : S.light} icon={bottle ? 'replay' : 'shuffle'} onPress={() => (bottle ? release((Math.random() < 0.5 ? -1 : 1) * (15 + Math.random() * 13)) : lanterns())} disabled={phase !== 'attente'} testID="spin" />}
    >
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, marginHorizontal: -18 }}>
        <GestureDetector gesture={pan}>
          <View style={{ width: board, height: board }} accessibilityLabel={bottle ? S.spinHelp : S.lampHelp}>
            <View style={{ position: 'absolute', left: (board - table) / 2, top: (board - table) / 2 }}><Table size={table} /></View>
            {state.players.map((p, i) => <Seat key={p.id} player={p} index={i} count={n} radius={radius} center={board / 2} size={face} at={at} named={n <= 8} />)}
            <View style={styles.middle}>{bottle ? <Animated.View style={spinStyle}><Bottle length={table * 0.82} /></Animated.View> : <Lantern size={table * 0.62} />}</View>
            {chosen ? <Enter entering={ZoomIn.springify().damping(12)} style={styles.middle}><View style={[styles.badge, { width: table * 0.97, height: table * 0.97 }]}><Face player={chosen} size={table * 0.44} ring={T.gold} /><H testID="chosen" size={fitFont(chosen.name, { width: table * 0.78, max: 40, min: 22, ratio: 0.62 })}>{chosen.name}</H></View></Enter> : null}
          </View>
        </GestureDetector>
        <View style={styles.help}><P center style={{ color: T.cream, fontSize: 16, lineHeight: 21 }}>{soft ? S.softer : bottle ? S.spinHelp : S.lampHelp}</P></View>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  name: { fontFamily: T.text, fontSize: 13.5, lineHeight: 17, color: '#fff', backgroundColor: 'rgba(51,9,29,0.8)', borderRadius: 9, paddingHorizontal: 7, marginTop: -5, maxWidth: 84, overflow: 'hidden' },
  middle: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' },
  badge: { backgroundColor: T.cream, borderRadius: 300, alignItems: 'center', justifyContent: 'center', borderWidth: 6, borderColor: T.gold },
  help: { backgroundColor: 'rgba(51,9,29,0.78)', borderRadius: 24, paddingHorizontal: 18, paddingVertical: 8, marginHorizontal: 18 },
});
