import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, SlideInLeft, SlideInRight, useAnimatedStyle, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { GameSounds } from '@/core/audio/useGameSounds';
import { CUSTOM_LENGTH, type CustomError } from '@/core/cards/custom';
import { LEVELS, type Level } from '@/core/cards/levels';
import type { CustomCards } from '@/core/cards/useCustomCards';
import { haptic } from '@/core/haptics';
import type { Setup } from '@/core/session/setup';
import { useTicker } from '@/core/session/useTicker';
import { ArtSlot } from '@/core/ui/ArtSlot';
import { Icon } from '@/core/ui/icons';
import { useLoop } from '@/core/ui/motion';
import { Tap } from '@/core/ui/Tap';
import { fitFont, Txt } from '@/core/ui/Txt';
import { typo } from '@/i18n';
import { useScreen } from '@/core/ui/useScreen';
import { Bottle, Coaster, Confetti, KindIcon, MidnightClock, Rooftop, Table } from './art';
import { badges, hour, night, secondsIn, type Action, type Kind, type Options, type State } from './logic/engine';
import type { sounds as bank } from './sounds';
import { S } from './strings';
import { T } from './theme';
import { Face, H, P, Page, Pick, Pill, Sheet } from './ui';

export interface PlayProps {
  state: State;
  dispatch: (a: Action) => void;
  sounds: GameSounds<typeof bank>;
  onQuit: () => void;
  onRules: () => void;
}

export function TitleScreen({ canResume, onPlay, onResume, onRules, onQuit }: { canResume: boolean; onPlay: () => void; onResume: () => void; onRules: () => void; onQuit: () => void }) {
  const { width, height } = useScreen();
  const insets = useSafeAreaInsets();
  const t = useLoop(9000, { yoyo: false });
  const turn = useAnimatedStyle(() => ({ transform: [{ rotate: `${24 + 360 * t.value}deg` }] }));
  const s = Math.min(width * 0.82, height * 0.4);
  return (
    <View style={{ flex: 1, zIndex: 0, backgroundColor: T.night }}>
      <ArtSlot slot="hero.action-verite" style={{ ...StyleSheet.absoluteFill, zIndex: -1 }}><Rooftop width={width} height={height} p={0.12} top={insets.top + 8} /></ArtSlot>
      <Tap onPress={onQuit} label={S.hub} style={[styles.corner, { top: insets.top + 6 }]} testID="quit"><Icon name="back" size={24} color={T.ink} weight={3.2} /></Tap>
      <View style={{ flex: 1, alignItems: 'center', paddingTop: insets.top + Math.max(78, height * 0.11), paddingBottom: insets.bottom + 18 }}>
        <Animated.View entering={FadeInDown.duration(500)}><Txt accessibilityRole="header" numberOfLines={1} maxFontSizeMultiplier={1} style={[styles.logo, { fontSize: Math.min(width * 0.11, 60), lineHeight: Math.min(width * 0.17, 80) }]}>{S.name}</Txt></Animated.View>
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}><View style={StyleSheet.absoluteFill}><Table size={s} /></View><Animated.View style={turn}><Bottle length={s * 0.74} /></Animated.View></View>
        </View>
        <View style={{ width: '100%', maxWidth: 480, paddingHorizontal: 20, gap: 13 }}>
          <View style={styles.tagline}><P center style={{ color: '#fff' }}>{S.tagline}</P></View>
          {canResume ? <Pill label={S.resume} icon="play" onPress={onResume} testID="resume" /> : null}
          <Pill label={S.play} tone={canResume ? 'nuit' : 'or'} onPress={onPlay} testID="play" />
          <Pill small tone="nuit" label={S.rules} icon="help" onPress={onRules} testID="rules" />
        </View>
      </View>
    </View>
  );
}

const LEVEL_LOOK: Record<Level, { bg: string; fg: string }> = { famille: { bg: T.gold, fg: T.ink }, amis: { bg: T.orange, fg: T.ink }, audacieux: { bg: '#D81E47', fg: '#fff' } };

export function SetupScreen({ setup, custom, onStart, onBack, onManage, onEdit }: { setup: Setup<Options>; custom: CustomCards; onStart: () => void; onBack: () => void; onManage: () => void; onEdit: () => void }) {
  const { options: o, setOption } = setup;
  const { width } = useScreen();
  const d = Math.min(128, (Math.min(width, 540) - 36) / 3 + 4);
  return (
    <Page title={S.setupTitle} sub={setup.valid ? S.setupCount(setup.count) : S.needMore(setup.missing)} onQuit={onBack} foot={<Pill label={S.start} icon="play" onPress={onStart} disabled={!setup.valid} testID="start" />}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', paddingTop: 14 }}>
        {setup.group.map((p) => <Tap key={p.id} onPress={() => setup.toggle(p.id)} role="checkbox" checked={setup.isIn(p.id)} label={p.name} hapticKind="select" style={{ opacity: setup.isIn(p.id) ? 1 : 0.35 }}><Face player={p} size={52} /></Tap>)}
        <Tap onPress={onManage} label={S.manage} style={styles.plus} testID="manage"><Icon name="plus" size={26} color={T.cream} weight={3.4} /></Tap>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'center' }} accessibilityRole="radiogroup" accessibilityLabel={S.level}>
        {LEVELS.map((l) => {
          const on = o.level === l;
          const c = LEVEL_LOOK[l];
          return (
            <Tap key={l} onPress={() => setOption('level', l)} role="radio" checked={on} selected={on} label={`${S.levels[l].name}, ${S.levels[l].text}`} hapticKind="select" style={[styles.level, { width: d, height: d, borderRadius: d, backgroundColor: c.bg, marginHorizontal: -3, borderColor: on ? '#fff' : 'transparent', opacity: on ? 1 : 0.72, zIndex: on ? 2 : 1 }]} testID={`level-${l}`}>
              <Txt numberOfLines={1} style={{ fontFamily: T.title, fontSize: fitFont('Audacieux', { width: d - 14, max: 21, min: 12, ratio: 0.68 }), lineHeight: 28, color: c.fg, paddingHorizontal: 2 }}>{S.levels[l].name}</Txt>
              <Txt style={{ fontFamily: T.text, fontSize: 12.5, lineHeight: 15, color: c.fg, textAlign: 'center' }}>{S.levels[l].text}</Txt>
            </Tap>
          );
        })}
      </View>
      <Sheet>
        <Pick label={S.draw} value={o.draw} onChange={(v) => setOption('draw', v)} options={(['bouteille', 'hasard'] as const).map((v) => ({ value: v, label: S.draws[v] }))} />
        <Pick label={S.turns} value={o.turns} onChange={(v) => setOption('turns', v)} options={[12, 20, 32].map((v) => ({ value: v, label: S.turnsLabel(v) }))} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Tap onPress={() => setOption('custom', !o.custom)} role="switch" checked={o.custom} label={S.mineOn} hapticKind="select" style={[styles.switch, o.custom && { backgroundColor: '#D81E47', alignItems: 'flex-end' }]}><View style={styles.knob} /></Tap>
          <View style={{ flex: 1 }}><P>{S.mine}</P><P style={{ fontSize: 14, lineHeight: 18 }}>{S.mineCount(custom.cards.length)}</P></View>
          <Pill small label={S.edit} icon="pencil" onPress={onEdit} testID="edit" />
        </View>
      </Sheet>
    </Page>
  );
}

export function CustomScreen({ custom, onBack }: { custom: CustomCards; onBack: () => void }) {
  const [kind, setKind] = useState<Kind>('action');
  const [text, setText] = useState('');
  const [error, setError] = useState<CustomError | null>(null);
  const submit = () => {
    const e = custom.add(text, kind);
    setError(e);
    haptic(e ? 'warning' : 'success');
    if (!e) setText('');
  };
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <Page title={S.mineTitle} sub={S.mineCount(custom.cards.length)} onQuit={onBack} p={0.35} foot={<Pill label={S.finish} icon="check" onPress={onBack} testID="custom-done" />}>
        <Sheet style={{ marginTop: 14 }}>
          <View style={{ flexDirection: 'row', gap: 8 }} accessibilityRole="radiogroup">
            {(['action', 'verite'] as const).map((k) => <Tap key={k} onPress={() => setKind(k)} role="radio" checked={kind === k} selected={kind === k} label={S.kinds[k]} hapticKind="select" style={[styles.kind, kind === k && { backgroundColor: k === 'action' ? '#D81E47' : T.gold }]} testID={`kind-${k}`}><KindIcon kind={k} size={22} color={kind === k ? (k === 'action' ? '#fff' : T.ink) : T.ink} /><Txt style={{ fontFamily: T.title, fontSize: 19, lineHeight: 26, color: kind === k && k === 'action' ? '#fff' : T.ink }}>{S.kinds[k]}</Txt></Tap>)}
          </View>
          <TextInput value={text} onChangeText={(v) => { setText(v); setError(null); }} onSubmitEditing={submit} submitBehavior="submit" placeholder={S.placeholder[kind]} placeholderTextColor="#8A5A5E" maxLength={CUSTOM_LENGTH} accessibilityLabel={S.placeholder[kind]} returnKeyType="done" style={styles.input} testID="custom-input" />
          {error ? <P style={{ color: '#B01038' }}>{S.errors[error]}</P> : null}
          <Pill small label={S.add} icon="plus" onPress={submit} disabled={text.trim().length === 0} testID="custom-add" />
          <P style={{ fontSize: 14.5, lineHeight: 19 }}>{S.mineHelp}</P>
        </Sheet>
        {custom.cards.length === 0 ? <View style={{ alignItems: 'center', gap: 6 }}><Bottle length={120} /><View style={styles.tagline}><P center style={{ color: '#fff' }}>{S.empty}</P></View></View> : null}
        {[...custom.cards].reverse().map((c) => (
          <View key={c.id} style={styles.mine}>
            <KindIcon kind={c.kind === 'action' ? 'action' : 'verite'} size={24} color={T.ink} />
            <P style={{ flex: 1 }}>{typo(c.text)}</P>
            <Tap onPress={() => custom.remove(c.id)} label={S.remove(c.text)} style={styles.trash} testID="custom-remove"><Icon name="trash" size={22} color="#B01038" weight={2.8} /></Tap>
          </View>
        ))}
      </Page>
    </KeyboardAvoidingView>
  );
}

/** Le choix : deux grands disques qui se touchent. */
function Choice({ state, dispatch, onKind, onQuit, onRules }: PlayProps & { onKind: (k: Kind) => void }) {
  const { width, height } = useScreen();
  const player = state.players.find((p) => p.id === state.current)!;
  const d = Math.min(width * 0.6, height * 0.29, 300);
  const disc = (k: Kind) => (
    <Tap onPress={() => onKind(k)} label={S.kinds[k]} sound={null} hapticKind="medium" sink={5} style={{ width: d, height: d, borderRadius: d, backgroundColor: k === 'action' ? '#D81E47' : T.gold, alignItems: 'center', justifyContent: 'center', borderWidth: 7, borderColor: T.cream }} testID={`choose-${k}`}>
      <KindIcon kind={k} size={d * 0.34} color={k === 'action' ? T.gold : T.ink} />
      <Txt maxFontSizeMultiplier={1.1} style={{ fontFamily: T.title, fontSize: d * 0.19, lineHeight: d * 0.27, color: k === 'action' ? '#fff' : T.ink, paddingHorizontal: 4 }}>{S.kinds[k]}</Txt>
    </Tap>
  );
  return (
    <Page title={player.name} sub={S.youAre} onQuit={onQuit} onRules={onRules} p={night(state)} scroll={false}
      foot={<View style={{ flexDirection: 'row', gap: 10 }}><Pill small tone="nuit" label={S.chance} icon="dice" onPress={() => onKind(Math.random() < 0.5 ? 'action' : 'verite')} style={{ flex: 1.15, paddingHorizontal: 8 }} testID="choose-any" /><Pill small tone="nuit" label={S.skip} onPress={() => dispatch({ t: 'passe' })} style={{ flex: 1, paddingHorizontal: 8 }} testID="pass" /></View>}
    >
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Animated.View entering={SlideInLeft.duration(320)} style={{ alignSelf: 'flex-start' }}>{disc('action')}</Animated.View>
        <Animated.View entering={SlideInRight.duration(320)} style={{ alignSelf: 'flex-end', marginTop: -d * 0.2 }}>{disc('verite')}</Animated.View>
        <Animated.View entering={ZoomIn.delay(180).duration(260)} style={{ position: 'absolute', right: 6, top: '6%' }}><Face player={player} size={Math.min(104, width * 0.27)} ring={T.gold} /></Animated.View>
      </View>
    </Page>
  );
}

/** Chrono proposé quand la carte donne une durée. */
function Timer({ seconds, sounds }: { seconds: number; sounds: PlayProps['sounds'] }) {
  const [left, setLeft] = useState<number | null>(null);
  const running = left !== null && left > 0;
  useTicker(running, () => {
    if (left === null) return;
    if (left === 1) { sounds.play('good'); haptic('success'); } else if (left <= 6) { sounds.play('tick', 0.8); haptic('light'); }
    setLeft(left - 1);
  });
  return (
    <Tap onPress={() => setLeft(running ? null : seconds)} label={S.timer(seconds)} style={[styles.timer, running && { backgroundColor: T.gold }]} testID="timer">
      <Icon name="clock" size={21} color={T.ink} weight={3} />
      <Txt accessibilityRole="timer" accessibilityLabel={S.timerLeft} style={{ fontFamily: T.text, fontSize: 18, color: T.ink }}>{running ? `${left} s` : S.timer(seconds)}</Txt>
    </Tap>
  );
}

function Drawn({ state, dispatch, sounds, onOther, onQuit, onRules }: PlayProps & { onOther: () => void }) {
  const { width, height } = useScreen();
  const player = state.players.find((p) => p.id === state.current)!;
  const card = state.card!;
  const action = card.kind === 'action';
  const d = Math.min(width - 14, height * 0.5, 480);
  const fg = action ? '#fff' : T.ink;
  const seconds = secondsIn(card.text);
  const size = fitFont(card.text, { width: d * 0.7, max: 31, min: 18, ratio: 0.53, lines: card.text.length > 70 ? 6 : 5 });
  return (
    <Page title={player.name} sub={hour(state)} onQuit={onQuit} onRules={onRules} p={night(state)} scroll={false}
      foot={<><Pill label={action ? S.done : S.answered} icon="check" sound="good" onPress={() => dispatch({ t: 'fait' })} testID="done" /><View style={{ flexDirection: 'row', gap: 10 }}><Pill small tone="nuit" label={S.other} icon="shuffle" onPress={onOther} disabled={state.swapped} style={{ flex: 1 }} testID="other" /><Pill small tone="nuit" label={S.pass} onPress={() => dispatch({ t: 'passe' })} style={{ flex: 1 }} testID="pass" /></View></>}
    >
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', marginHorizontal: -18 }}>
        <Animated.View key={card.id} entering={ZoomIn.springify().damping(13)} style={{ width: d, height: d, alignItems: 'center', justifyContent: 'center' }}>
          <View style={StyleSheet.absoluteFill}><Coaster size={d} color={action ? '#D81E47' : T.gold} rim={T.cream} /></View>
          <View style={{ position: 'absolute', top: -d * 0.045 }}><Face player={player} size={d * 0.21} ring={T.cream} /></View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: d * 0.06 }}><KindIcon kind={card.kind} size={24} color={action ? T.gold : T.ink} /><Txt style={{ fontFamily: T.title, fontSize: 24, lineHeight: 32, color: fg, paddingHorizontal: 3 }}>{S.kinds[card.kind]}</Txt></View>
          <Txt testID="card-text" style={{ fontFamily: T.text, color: fg, textAlign: 'center', width: d * 0.76, fontSize: size, lineHeight: size * 1.24, marginTop: 6 }}>{card.text}</Txt>
          {card.id.startsWith('perso-') ? <Txt style={{ fontFamily: T.text, fontSize: 14, color: fg, marginTop: 6 }}>{S.group}</Txt> : null}
          {seconds ? <View style={{ marginTop: 8 }}><Timer seconds={seconds} sounds={sounds} /></View> : null}
        </Animated.View>
      </View>
    </Page>
  );
}

export function TurnScreen(props: PlayProps & { onKind: (k: Kind) => void; onOther: () => void }) {
  return props.state.phase === 'choix' ? <Choice {...props} /> : <Drawn {...props} />;
}

export function EndScreen({ state, onReplay, onSetup, onQuit, onRules }: PlayProps & { onReplay: () => void; onSetup: () => void }) {
  const { height } = useScreen();
  const all = badges(state);
  const stars = state.players.filter((p) => all[p.id] === 'etoile');
  return (
    <Page title={S.name} onQuit={onQuit} onRules={onRules} p={1} extra={<Confetti />} foot={<><Pill label={S.replay} icon="replay" onPress={onReplay} testID="replay" /><Pill small tone="nuit" label={S.change} onPress={onSetup} testID="change" /></>}>
      <Animated.View entering={ZoomIn.duration(420)} style={{ alignItems: 'center', gap: 2, paddingTop: 12 }}>
        <MidnightClock size={Math.min(130, height * 0.16)} />
        <H testID="winner" size={46} color={T.gold} style={styles.glow}>{S.end}</H>
      </Animated.View>
      <Animated.View entering={FadeIn.delay(500)}>
        <Sheet style={{ gap: 9 }}>
          {stars.length ? <H size={23}>{S.star(stars.length)}</H> : null}
          {stars.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>{stars.map((p) => <View key={p.id} style={{ alignItems: 'center', maxWidth: 150 }}><Face player={p} size={stars.length > 3 ? 56 : 80} ring={T.gold} /><P style={{ fontSize: 18 }}>{p.name}</P><P style={{ fontSize: 13, lineHeight: 16 }} center>{S.tally(state.tally[p.id]!.action, state.tally[p.id]!.verite)}</P></View>)}</View> : null}
          {state.players.filter((p) => all[p.id] !== 'etoile').map((p) => (
            <View key={p.id} style={styles.row}><Face player={p} size={46} /><View style={{ flex: 1 }}><P>{p.name}</P><P style={{ fontSize: 14, lineHeight: 18, color: '#7A2A44' }}>{S.tally(state.tally[p.id]!.action, state.tally[p.id]!.verite)}</P></View><Txt style={{ fontFamily: T.title, fontSize: 17, lineHeight: 24, color: '#B01038', paddingHorizontal: 3 }}>{S.badges[all[p.id]!]}</Txt></View>
          ))}
        </Sheet>
      </Animated.View>
    </Page>
  );
}

/** Garde le panneau des cartes hors de la session de jeu. */
export function useEditor() {
  const [editing, setEditing] = useState(false);
  const back = useCallback(() => {
    if (!editing) return false;
    setEditing(false);
    return true;
  }, [editing]);
  return { editing, open: () => setEditing(true), close: () => setEditing(false), back };
}

const styles = StyleSheet.create({
  corner: { position: 'absolute', left: 12, width: 50, height: 50, borderRadius: 25, backgroundColor: T.cream, alignItems: 'center', justifyContent: 'center', zIndex: 3 },
  tagline: { alignSelf: 'center', backgroundColor: 'rgba(51,9,29,0.78)', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 7 },
  logo: { fontFamily: T.title, color: T.gold, textAlign: 'center', paddingHorizontal: 8, transform: [{ rotate: '-4deg' }], textShadowColor: T.ink, textShadowOffset: { width: 3, height: 4 }, textShadowRadius: 1 },
  plus: { width: 52, height: 52, borderRadius: 26, borderWidth: 3, borderStyle: 'dashed', borderColor: T.cream, backgroundColor: 'rgba(51,9,29,0.5)', alignItems: 'center', justifyContent: 'center' },
  level: { alignItems: 'center', justifyContent: 'center', borderWidth: 5, paddingHorizontal: 2 },
  switch: { width: 64, height: 48, borderRadius: 26, backgroundColor: '#CFA58B', justifyContent: 'center', paddingHorizontal: 6 },
  knob: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#fff' },
  kind: { flex: 1, minHeight: 50, borderRadius: 26, backgroundColor: '#FFD9AE', flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  input: { minHeight: 52, borderRadius: 26, backgroundColor: '#fff', paddingHorizontal: 18, fontFamily: T.text, fontSize: 17, color: T.ink },
  mine: { flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: T.cream, borderRadius: 28, paddingLeft: 17, paddingRight: 6, minHeight: 58, paddingVertical: 5 },
  trash: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  timer: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, borderRadius: 26, paddingHorizontal: 17, backgroundColor: T.cream },
  row: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  glow: { textShadowColor: T.ink, textShadowRadius: 8, textShadowOffset: { width: 0, height: 3 } },
});
