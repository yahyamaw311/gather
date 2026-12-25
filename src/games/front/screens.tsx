import { StatusBar } from 'expo-status-bar';
import { useContext, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { BounceIn, FadeIn, FadeOut, SlideInDown, useAnimatedStyle, ZoomIn } from 'react-native-reanimated';

import type { GameSounds } from '@/core/audio/useGameSounds';
import { haptic } from '@/core/haptics';
import { CoveredContext } from '@/core/session/covered';
import type { Setup } from '@/core/session/setup';
import { useAppActive } from '@/core/session/useAppActive';
import { useTicker } from '@/core/session/useTicker';
import { useBox } from '@/core/shell/landscape';
import { Enter } from '@/core/ui/Enter';
import { ArtSlot } from '@/core/ui/ArtSlot';
import { Icon } from '@/core/ui/icons';
import { useLoop } from '@/core/ui/motion';
import { Tap } from '@/core/ui/Tap';
import { fitFont, Txt } from '@/core/ui/Txt';
import { listNames } from '@/i18n';
import { Bulbs, CategoryIcon, Gesture, MicroMax, Studio } from './art';
import { CATEGORIES, wordsIn, type Category } from './content/words';
import { currentWord, found, guesser, ranking, totalTurns, type Action, type Options, type Result, type State } from './logic/engine';
import type { sounds as bank } from './sounds';
import { S } from './strings';
import { T } from './theme';
import { Big, Key, Lights, P, Page, Round, Star, wordSize } from './ui';
import { useTilt } from './useTilt';

export interface PlayProps {
  state: State;
  dispatch: (a: Action) => void;
  sounds: GameSounds<typeof bank>;
  onQuit: () => void;
  onRules: () => void;
  resumed: boolean;
}

export function TitleScreen({ canResume, onPlay, onResume, onRules, onQuit }: { canResume: boolean; onPlay: () => void; onResume: () => void; onRules: () => void; onQuit: () => void }) {
  const box = useBox();
  const w = Math.min(box.width - 24, 480);
  const h = Math.min(w * 0.6, box.height * 0.3);
  const max = Math.min(w * 0.5, box.height * 0.24);
  const logo = Math.min(w * 0.185, h * 0.36);
  const t = useLoop(900);
  const hop = useAnimatedStyle(() => ({ transform: [{ translateY: -t.value * 9 }, { rotate: `${t.value * 5 - 2.5}deg` }] }));
  return (
    <View style={{ flex: 1, zIndex: 0, backgroundColor: T.blue }}>
      <ArtSlot slot="hero.front" style={StyleSheet.absoluteFill}><Studio width={box.width} height={box.height} /></ArtSlot>
      <View style={{ position: 'absolute', left: 12, top: box.top + 6, zIndex: 3 }}><Round icon="back" label={S.hub} onPress={onQuit} testID="quit" /></View>
      <View style={{ flex: 1, alignItems: 'center', paddingTop: box.top + 66, paddingBottom: box.bottom + 16 }}>
        <Enter entering={ZoomIn.duration(360)} style={{ width: w, height: h, alignItems: 'center', justifyContent: 'center' }}>
          <View style={[StyleSheet.absoluteFill, { margin: 10, borderRadius: 24, backgroundColor: T.night }]} />
          <Bulbs width={w} height={h} />
          <View accessible accessibilityRole="header" accessibilityLabel={S.name}>
            <Txt maxFontSizeMultiplier={1} style={[styles.logo, { fontSize: logo, lineHeight: logo * 1.14, color: T.lime }]}>TÊTE</Txt>
            <Txt maxFontSizeMultiplier={1} style={[styles.logo, { fontSize: logo * 0.62, lineHeight: logo * 0.71, marginTop: -logo * 0.16 }]}>D’AFFICHE</Txt>
          </View>
        </Enter>
        <View style={styles.tagline}><P center>{S.tagline}</P></View>
        <View style={{ flex: 1, justifyContent: 'center' }}>{box.height > 560 ? <Animated.View style={hop} accessibilityLabel={S.mascot}><MicroMax size={max} /></Animated.View> : null}</View>
        <View style={{ gap: 9, alignItems: 'center' }}>
          {canResume ? <Key width={w - 16} label={S.resume} icon="play" onPress={onResume} testID="resume" /> : null}
          <Key width={w - 16} label={S.play} tone={canResume ? 'pink' : 'lime'} onPress={onPlay} testID="play" />
          <Key width={w - 16} small tone="ghost" icon="help" label={S.rules} onPress={onRules} testID="rules" />
        </View>
      </View>
    </View>
  );
}

export function SetupScreen({ setup, onStart, onBack, onManage }: { setup: Setup<Options>; onStart: () => void; onBack: () => void; onManage: () => void }) {
  const box = useBox();
  const { options: o, setOption } = setup;
  const w = Math.min(box.width - 32, 640);
  const tile = (w - 10) / 2;
  const toggle = (c: Category) => setOption('categories', o.categories.includes(c) ? o.categories.filter((x) => x !== c) : [...o.categories, c]);
  return (
    <Page title={S.setupTitle} sub={setup.missing ? S.needMore(setup.missing) : S.setupCount(setup.count)} onQuit={onBack} foot={<Key width={w} label={S.start} icon="play" onPress={onStart} disabled={!setup.valid} testID="start" />}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16, flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
        {setup.group.map((p) => <Tap key={p.id} onPress={() => setup.toggle(p.id)} role="checkbox" checked={setup.isIn(p.id)} label={p.name} hapticKind="select"><Star player={p} size={62} off={!setup.isIn(p.id)} /></Tap>)}
        <Round icon="plus" label={S.manage} onPress={onManage} style={{ width: 62, height: 62, borderRadius: 31 }} testID="manage" />
      </ScrollView>
      <Lights label={S.seconds} value={o.seconds} onChange={(v) => setOption('seconds', v)} options={[45, 60, 90].map((v) => ({ value: v, label: S.sec(v) }))} />
      <Lights label={S.rounds} value={o.rounds} onChange={(v) => setOption('rounds', v)} options={[1, 2, 3].map((v) => ({ value: v, label: String(v) }))} />
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}><Txt style={styles.field}>{S.categories}</Txt><P style={{ fontSize: 15 }}>{S.words(wordsIn(o.categories).length)}</P></View>
        <Tap onPress={() => setOption('categories', [])} role="checkbox" checked={o.categories.length === 0} label={S.all} hapticKind="select" style={[styles.tile, { width: w }, o.categories.length === 0 && styles.tileOn]}>
          <Icon name="shuffle" size={26} color={o.categories.length === 0 ? T.night : T.lime} weight={3} /><Txt style={[styles.tileText, o.categories.length === 0 && { color: T.night }]}>{S.all}</Txt>
        </Tap>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {CATEGORIES.map((c) => {
            const on = o.categories.includes(c);
            return (
              <Tap key={c} onPress={() => toggle(c)} role="checkbox" checked={on} label={S.category[c]} hapticKind="select" style={[styles.tile, { width: tile }, on && styles.tileOn]}>
                <CategoryIcon id={c} size={30} color={on ? T.night : T.cyan} /><Txt numberOfLines={2} style={[styles.tileText, on && { color: T.night }]}>{S.category[c]}</Txt>
              </Tap>
            );
          })}
        </View>
      </View>
    </Page>
  );
}

export function ReadyScreen({ state, onGo, sensor, onQuit, onRules }: PlayProps & { onGo: () => void; sensor: boolean | null }) {
  const box = useBox();
  const player = guesser(state);
  const w = box.width - box.left - box.right;
  const art = Math.min(box.height * 0.3, 118);
  return (
    <Page title={S.onStage} sub={S.turn(state.turn + 1, totalTurns(state))} onQuit={onQuit} onRules={onRules} scroll={false}>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, gap: 20, paddingBottom: box.bottom + 8 }}>
        <Enter entering={BounceIn.duration(520)} style={{ width: w * 0.3, alignItems: 'center' }}>
          <Star player={player} size={Math.min(box.height * 0.42, w * 0.24)} name={false} />
          <Big size={fitFont(player.name, { width: w * 0.3, max: 38, min: 16, ratio: 0.78 })} style={{ color: T.lime }} testID="guesser">{player.name.toUpperCase()}</Big>
        </Enter>
        <View style={{ flex: 1, alignItems: 'center', gap: 10 }}>
          <P center style={{ fontSize: 19 }}>{S.ready}</P>
          <View style={{ flexDirection: 'row', gap: 22 }}>
            {([[0, ''], [1, S.found], [-1, S.pass]] as const).map(([dir, label]) => (
              <View key={dir} style={{ alignItems: 'center' }}><Gesture size={art} dir={dir} /><Txt style={{ fontFamily: T.bold, fontSize: 16, color: dir === 1 ? '#7CF7B5' : '#FFC08F' }}>{label}</Txt></View>
            ))}
          </View>
          {sensor !== false ? null : <P center style={{ fontSize: 15, lineHeight: 19, color: T.bulb }}>{S.noSensor}</P>}
          <Key width={Math.min(w * 0.5, 360)} label={S.go} icon="play" onPress={onGo} testID="go" />
        </View>
      </View>
    </Page>
  );
}

const HEAD = 4;
/** Compte à rebours puis jeu, sur un même écran : aucune transition entre « 1 » et le premier mot. */
export function LiveScreen({ state, dispatch, sounds, onQuit, onRules, resumed }: PlayProps) {
  const box = useBox();
  const covered = useContext(CoveredContext);
  const active = useAppActive();
  const [mode, setMode] = useState<'pause' | 'compte' | 'joue'>(resumed ? 'pause' : 'compte');
  const [count, setCount] = useState(HEAD);
  const [flash, setFlash] = useState<{ n: number; result: Result } | null>(null);
  const last = useRef(0);
  // Appel, règles ou sortie en plein jeu : on reprend par un nouveau décompte, avec un autre mot.
  if (mode !== 'pause' && (covered || !active)) setMode('pause');

  useTicker(mode === 'compte', () => {
    if (count > 1) {
      setCount(count - 1);
      sounds.play('count', 0.9);
      haptic('light');
      return;
    }
    sounds.play('go');
    haptic('heavy');
    dispatch({ t: state.phase === 'decompte' ? 'partez' : 'cache' });
    setMode('joue');
  });
  const left = state.remaining;
  useTicker(mode === 'joue', () => {
    dispatch({ t: 'tick' });
    if (left <= 11 && left > 1) sounds.play('tick', 0.9);
  });

  const answer = (result: Result) => {
    const now = Date.now();
    if (mode !== 'joue' || state.phase !== 'jeu' || now - last.current < 350) return;
    last.current = now;
    setFlash((f) => ({ n: (f?.n ?? 0) + 1, result }));
    sounds.play(result === 'trouve' ? 'good' : 'error', 0.9);
    haptic(result === 'trouve' ? 'success' : 'warning');
    dispatch({ t: 'carte', result });
  };
  useTilt(mode === 'compte' ? 'calibre' : mode === 'joue' && state.phase === 'jeu' ? 'joue' : 'off', answer);
  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(null), 480);
    return () => clearTimeout(timer);
  }, [flash]);

  const word = currentWord(state);
  const w = box.width - box.left - box.right;
  const h = box.height - box.top - box.bottom;
  const hot = mode === 'joue' && left <= 10;
  const fit = word ? wordSize(word, w - 96, h * 0.5) : null;
  return (
    <View style={{ flex: 1, zIndex: 0, backgroundColor: hot ? '#6A0E2E' : T.blue, paddingLeft: box.left, paddingRight: box.right, paddingTop: box.top, paddingBottom: box.bottom }}>
      <StatusBar hidden />
      {hot ? null : <Studio width={box.width} height={box.height} calm={mode === 'joue'} />}
      <View style={{ flex: 1 }}>
        <Bulbs width={w} height={h} lit={mode === 'joue' ? left / state.options.seconds : 1} hot={hot} />
        <View style={{ position: 'absolute', left: 32, top: 32, zIndex: 2 }}><Round icon="back" label={S.quitYes} onPress={onQuit} testID="quit" /></View>
        <View style={{ position: 'absolute', right: 32, top: 32, zIndex: 2 }}><Round icon="help" label={S.rules} onPress={onRules} testID="rules" /></View>
        {mode === 'pause' ? (
          <View style={styles.center}>
            <Big size={40} style={{ color: T.lime }}>{S.pausedTitle.toUpperCase()}</Big>
            <P center style={{ maxWidth: 460 }}>{S.pausedText}</P>
            <Key width={Math.min(330, w * 0.6)} label={S.unpause} icon="play" onPress={() => { setCount(HEAD); setMode('compte'); }} testID="unpause" />
          </View>
        ) : mode === 'compte' ? (
          <View style={styles.center} testID="countdown">
            <Enter key={count} entering={ZoomIn.duration(240)} style={{ alignItems: 'center' }}>
              {count === HEAD ? <><Gesture size={h * 0.4} dir={0} /><Big size={Math.min(46, w * 0.06)} style={{ color: T.lime }}>{S.onHead.toUpperCase()}</Big></> : <Big size={h * 0.6} style={{ color: count === 1 ? T.lime : '#fff' }}>{count}</Big>}
            </Enter>
          </View>
        ) : (
          <>
            <View style={[styles.clock, { left: w / 2 - 70 }]}><Txt accessibilityRole="timer" maxFontSizeMultiplier={1} style={{ fontFamily: T.title, fontSize: 40, lineHeight: 48, color: hot ? '#fff' : T.bulb }}>{left}</Txt></View>
            <View style={[styles.center, { paddingBottom: h * 0.12 }]}>
              {word && fit ? <Enter key={state.index} entering={ZoomIn.duration(200)}><Big size={fit.size} testID="word" style={{ width: w - 72 }}>{word.toUpperCase()}</Big></Enter> : null}
            </View>
            <View style={{ position: 'absolute', left: 32, right: 32, bottom: 30, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Key width={Math.min(196, w * 0.27)} label={S.pass} icon="up" tone="passed" sound={null} onPress={() => answer('passe')} testID="pass" />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Icon name="check" size={26} color={T.lime} weight={4} /><Big size={34} style={{ color: T.lime }}>{found(state)}</Big></View>
              <Key width={Math.min(196, w * 0.27)} label={S.found} icon="down" tone="found" sound={null} onPress={() => answer('trouve')} testID="found" />
            </View>
          </>
        )}
      </View>
      {flash ? (
        <Enter key={flash.n} entering={FadeIn.duration(60)} exiting={FadeOut.duration(140)} style={[styles.flash, { backgroundColor: flash.result === 'trouve' ? T.found : T.passed }]}>
          <Enter entering={ZoomIn.duration(160)} style={{ alignItems: 'center' }}><Icon name={flash.result === 'trouve' ? 'check' : 'forward'} size={h * 0.3} color="#fff" weight={4} /><Big size={Math.min(76, w * 0.1)}>{(flash.result === 'trouve' ? S.found : S.passed).toUpperCase()}</Big></Enter>
        </Enter>
      ) : null}
    </View>
  );
}

export function RecapScreen({ state, dispatch, onQuit, onRules }: PlayProps) {
  const box = useBox();
  const w = box.width - box.left - box.right;
  const n = found(state);
  const next = state.turn + 1 < totalTurns(state) ? state.players[(state.turn + 1) % state.players.length]! : null;
  return (
    <Page title={guesser(state).name} sub={S.turn(state.turn + 1, totalTurns(state))} onQuit={onQuit} onRules={onRules} scroll={false}>
      <StatusBar hidden />
      <View style={{ flex: 1, flexDirection: 'row', paddingHorizontal: 16, gap: 16, paddingBottom: box.bottom + 10 }}>
        <View style={{ width: w * 0.32, alignItems: 'center', justifyContent: 'space-between' }}>
          <Enter entering={BounceIn.duration(500)} style={{ alignItems: 'center' }}>
            <Big size={Math.min(box.height * 0.28, 110)} style={{ color: T.lime }} testID="score">{n}</Big>
            <P center style={{ fontFamily: T.bold }}>{S.recapTitle(n).replace(/^\d+\s/, '')}</P>
          </Enter>
          <Key width={w * 0.32} label={next ? S.next(next.name) : S.results} icon="forward" onPress={() => dispatch({ t: 'suite' })} testID="next" />
        </View>
        <View style={styles.board}>
          <P center style={{ fontSize: 15, lineHeight: 19, color: T.bulb }}>{state.cards.length ? S.recapHelp : S.noWord}</P>
          <ScrollView contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingVertical: 8 }} showsVerticalScrollIndicator={false}>
            {state.cards.map((c, i) => {
              const ok = c.result === 'trouve';
              return (
                <Tap key={i} onPress={() => dispatch({ t: 'corrige', i })} role="checkbox" checked={ok} label={c.word} hapticKind="select" style={[styles.chip, { backgroundColor: ok ? T.found : c.result ? T.passed : T.deep }]} testID="card">
                  <Icon name={ok ? 'check' : c.result ? 'close' : 'clock'} size={18} color="#fff" weight={3.4} /><Txt numberOfLines={1} style={{ fontFamily: T.bold, fontSize: 17, color: '#fff', flexShrink: 1 }}>{c.word}</Txt>
                </Tap>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Page>
  );
}

export function EndScreen({ state, onReplay, onSetup, onQuit, onRules }: PlayProps & { onReplay: () => void; onSetup: () => void }) {
  const box = useBox();
  const w = box.width - box.left - box.right;
  const list = ranking(state);
  const best = list.filter((r) => r.rank === 1);
  const who = (id: string) => state.players.find((p) => p.id === id)!;
  const podium = [list[1], list[0], list[2]];
  const col = w * 0.155;
  const base = box.height * 0.34;
  return (
    <Page title={S.endTitle} onQuit={onQuit} onRules={onRules} scroll={false}>
      <StatusBar hidden />
      <View style={{ flex: 1, flexDirection: 'row', paddingHorizontal: 16, gap: 18, paddingBottom: box.bottom + 10 }}>
        <View style={{ width: col * 3 + 12, justifyContent: 'flex-end' }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6 }}>
            {podium.map((r, i) => (r ? (
              <Enter key={r.id} entering={SlideInDown.delay(i === 1 ? 420 : i === 0 ? 210 : 0).duration(380)} style={{ width: col, alignItems: 'center' }}>
                <Star player={who(r.id)} size={Math.min(col * 0.62, box.height * 0.2)} />
                <View style={[styles.step, { width: col, height: base * [0.62, 1, 0.42][r.rank === 1 ? 1 : r.rank === 2 ? 0 : 2]!, backgroundColor: r.rank === 1 ? T.lime : r.rank === 2 ? T.cyan : T.pink }]}><Big size={r.rank === 1 ? 44 : 30} style={{ color: T.night }}>{r.rank}</Big></View>
              </Enter>
            ) : <View key={i} style={{ width: col }} />))}
          </View>
        </View>
        <View style={{ flex: 1, gap: 8 }}>
          <Big testID="winner" size={fitFont(S.winner(listNames(best.map((r) => who(r.id).name)), best.length), { width: w - col * 3 - 80, max: 27, min: 14, ratio: 0.8, lines: 2 })} style={{ color: T.lime }}>{S.winner(listNames(best.map((r) => who(r.id).name)), best.length)}</Big>
          <ScrollView style={styles.board} contentContainerStyle={{ paddingVertical: 4 }} showsVerticalScrollIndicator={false}>
            {list.map((r) => <View key={r.id} style={styles.row}><Txt style={[styles.rowText, { width: 30, color: T.lime }]}>{r.rank}</Txt><Txt numberOfLines={1} style={[styles.rowText, { flex: 1 }]}>{who(r.id).name}</Txt><Txt style={styles.rowText}>{S.points(r.score)}</Txt></View>)}
          </ScrollView>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Key width={(w - col * 3 - 72) * 0.55} label={S.replay} icon="replay" onPress={onReplay} testID="replay" />
            <Key width={(w - col * 3 - 72) * 0.45} tone="ghost" label={S.change} onPress={onSetup} testID="change" />
          </View>
        </View>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  logo: { fontFamily: T.title, color: '#fff', textAlign: 'center' },
  tagline: { marginTop: 14, maxWidth: 340, borderRadius: 18, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: 'rgba(6,11,61,0.72)' },
  field: { fontFamily: T.bold, fontSize: 19, color: T.bulb },
  tile: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 18, paddingHorizontal: 12, backgroundColor: T.deep, borderWidth: 2.5, borderColor: T.cyan },
  tileOn: { backgroundColor: T.lime, borderColor: '#fff' },
  tileText: { flex: 1, fontFamily: T.bold, fontSize: 17, lineHeight: 20, color: '#fff' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 36 },
  clock: { position: 'absolute', top: 30, width: 140, alignItems: 'center', zIndex: 1 },
  flash: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', zIndex: 4, pointerEvents: 'none' },
  board: { flex: 1, zIndex: 0, backgroundColor: 'rgba(6,11,61,0.72)', borderRadius: 18, borderWidth: 2.5, borderColor: T.cyan, paddingHorizontal: 12, paddingTop: 8 },
  chip: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: 24, paddingHorizontal: 14, maxWidth: '100%' },
  step: { alignItems: 'center', justifyContent: 'center', borderTopLeftRadius: 10, borderTopRightRadius: 10, marginTop: 4 },
  row: { minHeight: 34, flexDirection: 'row', alignItems: 'center' },
  rowText: { fontFamily: T.bold, fontSize: 18, color: '#fff' },
});
