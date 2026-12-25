import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { FadeIn, interpolate, useAnimatedStyle, useSharedValue, withSpring, withTiming, ZoomIn } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import type { Drawn } from '@/core/cards/custom';
import { haptic } from '@/core/haptics';
import type { Player } from '@/core/players/types';
import { useTicker } from '@/core/session/useTicker';
import { Enter } from '@/core/ui/Enter';
import { Icon } from '@/core/ui/icons';
import { useReduced } from '@/core/ui/motion';
import { Tap } from '@/core/ui/Tap';
import { fitFont, Txt } from '@/core/ui/Txt';
import { useScreen } from '@/core/ui/useScreen';
import { Coconut, Pebble, Toucan } from './art';
import { inPlay, reader, type State } from './logic/engine';
import type { PlayProps } from './screens';
import { S } from './strings';
import { T } from './theme';
import { Face, P, Page, Rock } from './ui';

const STORY = 30;
/** Sablier facultatif : trente secondes pour raconter son histoire. */
function Story({ sounds }: { sounds: PlayProps['sounds'] }) {
  const [left, setLeft] = useState(0);
  useTicker(left > 0, () => {
    if (left === 1) { sounds.play('good'); haptic('success'); } else if (left <= 6) { sounds.play('tick', 0.8); haptic('light'); }
    setLeft(left - 1);
  });
  return (
    <Tap onPress={() => setLeft(left > 0 ? 0 : STORY)} label={S.storyLabel(STORY)} style={[styles.story, left > 0 && { backgroundColor: T.mango }]} testID="story">
      <Icon name="clock" size={20} color={T.ink} weight={3.2} /><Txt accessibilityRole="timer" style={{ fontFamily: T.text, fontSize: 17, color: T.ink }}>{left > 0 ? `${left} s` : S.story}</Txt>
    </Tap>
  );
}

function Person({ player, on, amount, lives, size, onPress }: { player: Player; on: boolean; amount: number; lives: boolean; size: number; onPress: () => void }) {
  return (
    <Tap onPress={onPress} role="checkbox" checked={on} label={`${S.did(player.name, on)}, ${lives ? S.left(amount) : S.points(amount)}`} hapticKind="select" style={{ width: size + 12, alignItems: 'center', transform: [{ translateY: on ? -4 : 0 }] }} testID={`who-${player.name}`}>
      <Face player={player} size={size} ring={on ? T.hibiscus : T.sand} />
      <View style={styles.amount}>{lives ? <Coconut size={17} /> : null}<Txt style={{ fontFamily: T.title, fontSize: 14, lineHeight: 18, color: T.ink }}>{amount}</Txt></View>
      {on ? <View style={styles.check}><Icon name="check" size={16} color="#fff" weight={5} /></View> : null}
      <Txt numberOfLines={1} style={[styles.name, { fontSize: fitFont(player.name, { width: size - 2, max: 14, min: 11, ratio: 0.58 }) }, on && { backgroundColor: '#C41F4F', color: '#fff' }]}>{player.name}</Txt>
    </Tap>
  );
}

/** Une carte et ses aveux. Montée à neuf pour chaque carte : aucune sélection ne traîne. */
function Round({ state, onNext, onSkip, sounds, dispatch }: PlayProps & { onNext: (who: string[]) => void; onSkip: () => void }) {
  const { width, height } = useScreen();
  const reduced = useReduced();
  const [who, setWho] = useState<string[]>([]);
  const people = inPlay(state);
  const n = people.length;
  const lives = state.options.mode === 'vies';
  const w = Math.min(width, 540) - 36;
  const perRow = n <= 5 ? n : n <= 8 ? 4 : n <= 10 ? 5 : 6;
  const face = Math.min(n > 10 ? 44 : 58, (w - perRow * 12) / perRow);
  const rows = Math.ceil(n / perRow);
  const cardW = Math.min(w, 430);
  const cardH = Math.max(196, Math.min(cardW * 0.98, height - (height < 700 ? 232 : 310) - rows * (face + 24)));
  const tight = cardH < 240;
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const gone = useSharedValue(false);

  const leave = useCallback((right: boolean) => {
    haptic('medium');
    if (right) onNext(who); else onSkip();
  }, [onNext, onSkip, who]);
  const fly = (right: boolean) => {
    if (gone.value) return;
    gone.set(true);
    sounds.play('swipe');
    x.set(withTiming((right ? 1 : -1) * (width + 80), { duration: reduced ? 80 : 240 }, (ok) => { if (ok) scheduleOnRN(leave, right); }));
  };
  const whoosh = useCallback(() => sounds.play('swipe'), [sounds]);
  const pan = usePanGesture({
    activeOffsetX: [-8, 8],
    onUpdate: (e) => {
      'worklet';
      if (gone.value) return;
      x.set(e.translationX);
      y.set(e.translationY * 0.35);
    },
    onDeactivate: (e) => {
      'worklet';
      if (gone.value) return;
      const far = Math.abs(e.translationX) > cardW * 0.3 || Math.abs(e.velocityX) > 850;
      // Un élan contraire au déplacement annule le geste.
      if (far && e.translationX * e.velocityX >= -2000) {
        const right = e.translationX > 0;
        gone.set(true);
        scheduleOnRN(whoosh);
        x.set(withTiming((right ? 1 : -1) * (width + 80), { duration: 200 }, (ok) => { if (ok) scheduleOnRN(leave, right); }));
      } else {
        x.set(withSpring(0, { damping: 15, stiffness: 190 }));
        y.set(withSpring(0, { damping: 15, stiffness: 190 }));
      }
    },
  });
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value + Math.abs(x.value) * 0.06 }, { rotate: `${interpolate(x.value, [-width, width], [-22, 22], 'clamp')}deg` }] }));
  const yes = useAnimatedStyle(() => ({ opacity: interpolate(x.value, [14, 90], [0, 1], 'clamp') }));
  const no = useAnimatedStyle(() => ({ opacity: interpolate(x.value, [-90, -14], [1, 0], 'clamp') }));
  const under = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(Math.abs(x.value), [0, cardW * 0.6], [0.94, 1], 'clamp') }, { rotate: `${interpolate(Math.abs(x.value), [0, cardW * 0.6], [3, 0], 'clamp')}deg` }] }));

  const read = reader(state);
  const text = `${state.card.text}.`;
  const size = fitFont(text, { width: cardW * 0.78, max: tight ? 27 : 33, min: 19, ratio: 0.56, lines: tight ? 3 : 4 });
  return (
    <>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 }}>
        <View style={{ width: cardW, height: cardH, zIndex: 2 }}>
          <View style={{ position: 'absolute', right: tight ? 22 : -4, top: tight ? -38 : -cardH * 0.02 - 46, pointerEvents: 'none' }}><Toucan size={tight ? 62 : 84} mood={who.length * 2 >= n ? 'surpris' : 'content'} /></View>
          <Animated.View style={[StyleSheet.absoluteFill, under]}><Pebble width={cardW} height={cardH} color={T.mango} edge="#C97A0C" /></Animated.View>
          <GestureDetector gesture={pan}>
            <Animated.View style={[{ width: cardW, height: cardH }, move]} testID="swipe">
              <Enter entering={ZoomIn.duration(200)} style={{ flex: 1 }}>
                <Pebble width={cardW} height={cardH} color="#FFFAEC" edge="#D6AE68" />
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: cardW * 0.09, gap: 7 }}>
                  <Txt style={{ fontFamily: T.title, fontSize: tight ? 23 : 29, lineHeight: tight ? 29 : 36, color: '#C41F4F' }}>{S.never}</Txt>
                  <Txt testID="card-text" style={{ fontFamily: T.text, fontSize: size, lineHeight: size * 1.2, color: T.ink, textAlign: 'center' }}>{text}</Txt>
                  {state.card.id.startsWith('perso-') ? <Txt style={{ fontFamily: T.text, fontSize: 14, color: T.jungle }}>{S.group}</Txt> : null}
                  {tight ? null : <Story sounds={sounds} />}
                </View>
                {tight ? <View style={{ position: 'absolute', right: 16, bottom: -12 }}><Story sounds={sounds} /></View> : null}
                <Animated.View style={[styles.stamp, { left: 16, backgroundColor: T.jungle, transform: [{ rotate: '-12deg' }] }, yes]}><Txt style={styles.stampText}>{S.stampNext}</Txt></Animated.View>
                <Animated.View style={[styles.stamp, { right: 16, backgroundColor: '#C41F4F', transform: [{ rotate: '12deg' }] }, no]}><Txt style={styles.stampText}>{S.stampSkip}</Txt></Animated.View>
              </Enter>
            </Animated.View>
          </GestureDetector>
          <View style={styles.reader}><Face player={read} size={46} ring={T.mango} /></View>
        </View>
        <View style={styles.ask}><P center style={{ fontSize: 16.5, lineHeight: 20, color: '#fff' }}>{tight ? S.whoShort : S.who}</P></View>
        <Enter entering={FadeIn.duration(180)} style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', width: perRow * (face + 12) + 1, rowGap: 7 }}>
          {people.map((p) => <Person key={p.id} player={p} on={who.includes(p.id)} amount={state.scores[p.id]!} lives={lives} size={face} onPress={() => setWho((l) => (l.includes(p.id) ? l.filter((q) => q !== p.id) : [...l, p.id]))} />)}
        </Enter>
      </View>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
        <Tap onPress={() => { sounds.play('error', 0.5); dispatch({ t: 'annule' }); }} disabled={!state.undo} label={S.undo} sound={null} style={[styles.undo, !state.undo && { opacity: 0.4 }]} testID="undo"><Icon name="replay" size={25} color={T.ink} weight={3.4} /></Tap>
        <Rock small tone="sable" label={S.skip} sound={null} onPress={() => fly(false)} style={{ minHeight: 60, flex: 0.8, paddingHorizontal: 8 }} testID="skip" />
        <Rock label={S.nextN(who.length)} sound={null} onPress={() => fly(true)} style={{ minHeight: 60, flex: 1.6, paddingHorizontal: 8 }} small tone="mangue" icon="forward" testID="next" />
      </View>
    </>
  );
}

export function PlayScreen(props: PlayProps & { draw: (s: State) => Drawn }) {
  const { state, dispatch, sounds, draw, onQuit, onRules } = props;
  const lives = state.options.mode === 'vies';
  const onNext = useCallback((who: string[]) => {
    if (who.length > 0) sounds.play(lives ? 'coconut' : 'good');
    dispatch({ t: 'suivante', who, next: draw(state) });
  }, [dispatch, draw, lives, sounds, state]);
  const onSkip = useCallback(() => dispatch({ t: 'saute', next: draw(state) }), [dispatch, draw, state]);
  return (
    <Page title={lives ? S.countOpen(state.count + 1) : S.count(state.count + 1, state.options.cards)} sub={S.reads(reader(state).name)} onQuit={onQuit} onRules={onRules} scroll={false}>
      <Round key={`${state.turn}-${state.card.id}`} {...props} onNext={onNext} onSkip={onSkip} />
    </Page>
  );
}

const styles = StyleSheet.create({
  story: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 48, paddingHorizontal: 16, borderRadius: 26, borderTopLeftRadius: 20, backgroundColor: '#CFF3E6', marginTop: 3 },
  amount: { position: 'absolute', left: 0, top: -5, minWidth: 27, height: 23, paddingHorizontal: 4, borderRadius: 12, backgroundColor: '#FFFAEC', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 2 },
  check: { position: 'absolute', right: 1, top: -4, width: 25, height: 25, borderRadius: 13, backgroundColor: '#C41F4F', alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: T.text, fontSize: 14, lineHeight: 18, color: T.ink, backgroundColor: 'rgba(255,250,236,0.92)', borderRadius: 9, paddingHorizontal: 6, marginTop: -5, maxWidth: '100%', overflow: 'hidden' },
  stamp: { position: 'absolute', top: 20, borderRadius: 20, borderTopLeftRadius: 26, paddingHorizontal: 15, paddingVertical: 7 },
  stampText: { fontFamily: T.title, fontSize: 21, lineHeight: 27, color: '#fff' },
  reader: { position: 'absolute', left: 12, top: -18, pointerEvents: 'none' },
  ask: { backgroundColor: 'rgba(7,59,49,0.86)', borderRadius: 22, borderTopLeftRadius: 28, paddingHorizontal: 16, paddingVertical: 6 },
  undo: { width: 54, height: 58, borderRadius: 28, borderTopLeftRadius: 22, backgroundColor: T.sand, alignItems: 'center', justifyContent: 'center' },
});
