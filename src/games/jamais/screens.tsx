import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { GameSounds } from '@/core/audio/useGameSounds';
import { CUSTOM_LENGTH, type CustomError } from '@/core/cards/custom';
import { LEVELS, type Level } from '@/core/cards/levels';
import type { CustomCards } from '@/core/cards/useCustomCards';
import { haptic } from '@/core/haptics';
import type { Player } from '@/core/players/types';
import type { Setup } from '@/core/session/setup';
import { ArtSlot } from '@/core/ui/ArtSlot';
import { Icon } from '@/core/ui/icons';
import { Tap } from '@/core/ui/Tap';
import { fitFont, Txt } from '@/core/ui/Txt';
import { typo } from '@/i18n';
import { Bobbing, Coconut, Island, Pebble, Splash, Toucan } from './art';
import { ranking, winners, wisest, type Action, type Options, type State } from './logic/engine';
import type { sounds as bank } from './sounds';
import { S } from './strings';
import { T } from './theme';
import { Choose, Face, H, P, Page, Rock, Stone } from './ui';

export interface PlayProps {
  state: State;
  dispatch: (a: Action) => void;
  sounds: GameSounds<typeof bank>;
  onQuit: () => void;
  onRules: () => void;
}
const playerOf = (s: State, id: string): Player => s.players.find((p) => p.id === id)!;

export function TitleScreen({ canResume, onPlay, onResume, onRules, onQuit }: { canResume: boolean; onPlay: () => void; onResume: () => void; onRules: () => void; onQuit: () => void }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const w = Math.min(width - 56, 400);
  const h = Math.min(w * 0.5, height * 0.23);
  return (
    <View style={{ flex: 1, backgroundColor: T.lagoon }}>
      <ArtSlot slot="hero.jamais" style={{ ...StyleSheet.absoluteFill, zIndex: -1 }}><Island width={width} height={height} /></ArtSlot>
      <Tap onPress={onQuit} label={S.hub} style={[styles.corner, { top: insets.top + 6 }]} testID="quit"><Icon name="back" size={25} color={T.ink} weight={3.6} /></Tap>
      <View style={{ flex: 1, alignItems: 'center', paddingTop: insets.top + Math.max(66, height * 0.1), paddingBottom: insets.bottom + 18 }}>
        <Animated.View entering={ZoomIn.springify().damping(12)} style={{ width: w, height: h, alignItems: 'center', justifyContent: 'center' }}>
          <Pebble width={w} height={h} color={T.jungle} edge="#053E2E" />
          <Txt accessibilityRole="header" maxFontSizeMultiplier={1} style={{ fontFamily: T.title, color: T.sand, textAlign: 'center', fontSize: Math.min(w * 0.17, h * 0.36), lineHeight: Math.min(w * 0.2, h * 0.42) }}>{S.name.replace(' Jamais', '\nJamais')}</Txt>
        </Animated.View>
        <View style={{ flex: 1, justifyContent: 'center' }}><Bobbing><Toucan size={Math.min(width * 0.6, height * 0.3)} /></Bobbing></View>
        <View style={{ width: '100%', maxWidth: 480, paddingHorizontal: 20, gap: 13 }}>
          <View style={styles.tagline}><P center>{S.tagline}</P></View>
          {canResume ? <Rock label={S.resume} icon="play" onPress={onResume} testID="resume" /> : null}
          <Rock label={S.play} tone={canResume ? 'jungle' : 'mangue'} onPress={onPlay} testID="play" />
          <Rock small tone="sable" label={S.rules} icon="help" onPress={onRules} testID="rules" />
        </View>
      </View>
    </View>
  );
}

const LOOK: Record<Level, { bg: string; fg: string; edge: string }> = { famille: { bg: T.mango, fg: T.ink, edge: '#C97A0C' }, amis: { bg: '#7FE3C4', fg: T.ink, edge: '#2FA583' }, audacieux: { bg: '#C41F4F', fg: '#fff', edge: '#860F33' } };

export function SetupScreen({ setup, custom, onStart, onBack, onManage, onEdit }: { setup: Setup<Options>; custom: CustomCards; onStart: () => void; onBack: () => void; onManage: () => void; onEdit: () => void }) {
  const { options: o, setOption } = setup;
  const { width } = useWindowDimensions();
  const w = (Math.min(width, 540) - 36 - 20) / 3;
  return (
    <Page title={S.setupTitle} sub={setup.valid ? S.setupCount(setup.count) : S.needMore(setup.missing)} onQuit={onBack} foot={<Rock label={S.start} icon="play" onPress={onStart} disabled={!setup.valid} testID="start" />}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {setup.group.map((p) => <Tap key={p.id} onPress={() => setup.toggle(p.id)} role="checkbox" checked={setup.isIn(p.id)} label={p.name} hapticKind="select" style={{ opacity: setup.isIn(p.id) ? 1 : 0.4 }}><Face player={p} size={52} /></Tap>)}
        <Tap onPress={onManage} label={S.manage} style={styles.plus} testID="manage"><Icon name="plus" size={26} color={T.ink} weight={3.8} /></Tap>
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }} accessibilityRole="radiogroup" accessibilityLabel={S.level}>
        {LEVELS.map((l, i) => {
          const on = o.level === l;
          return (
            <Tap key={l} onPress={() => setOption('level', l)} role="radio" checked={on} selected={on} label={`${S.levels[l].name}, ${S.levels[l].text}`} hapticKind="select" style={{ width: w, height: 104, alignItems: 'center', justifyContent: 'center', opacity: on ? 1 : 0.75, transform: [{ rotate: `${(i - 1) * 3}deg` }, { scale: on ? 1.04 : 0.94 }] }} testID={`level-${l}`}>
              <Pebble width={w} height={96} color={LOOK[l].bg} edge={LOOK[l].edge} />
              {on ? <View style={styles.tick}><Icon name="check" size={18} color="#fff" weight={5} /></View> : null}
              <Txt numberOfLines={1} style={{ fontFamily: T.title, fontSize: fitFont('Audacieux', { width: w - 18, max: 22, min: 13, ratio: 0.62 }), lineHeight: 28, color: LOOK[l].fg }}>{S.levels[l].name}</Txt>
              <Txt style={{ fontFamily: T.text, fontSize: 13, lineHeight: 16, color: LOOK[l].fg, textAlign: 'center', paddingHorizontal: 8 }}>{S.levels[l].text}</Txt>
            </Tap>
          );
        })}
      </View>
      <Stone style={{ gap: 12 }}>
        <Choose label={S.mode} value={o.mode} onChange={(v) => setOption('mode', v)} options={(['vies', 'points'] as const).map((v) => ({ value: v, label: S.modes[v] }))} />
        <P style={{ fontSize: 15.5, lineHeight: 20 }}>{S.modeText[o.mode]}</P>
        {o.mode === 'vies' ? <Choose label={S.lives} value={o.lives} onChange={(v) => setOption('lives', v)} options={[3, 5, 7].map((v) => ({ value: v, label: String(v) }))} /> : <Choose label={S.cards} value={o.cards} onChange={(v) => setOption('cards', v)} options={[15, 20, 30].map((v) => ({ value: v, label: String(v) }))} />}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Tap onPress={() => setOption('custom', !o.custom)} role="switch" checked={o.custom} label={S.mineOn} hapticKind="select" style={[styles.switch, o.custom && { backgroundColor: T.jungle, alignItems: 'flex-end' }]}><Coconut size={34} /></Tap>
          <View style={{ flex: 1 }}><P>{S.mine}</P><P style={{ fontSize: 14.5, lineHeight: 18 }}>{S.mineCount(custom.cards.length)}</P></View>
          <Rock small label={S.edit} icon="pencil" onPress={onEdit} testID="edit" />
        </View>
      </Stone>
    </Page>
  );
}

export function CustomScreen({ custom, onBack }: { custom: CustomCards; onBack: () => void }) {
  const [text, setText] = useState('');
  const [error, setError] = useState<CustomError | null>(null);
  const submit = () => {
    // La carte complète déjà « Je n'ai jamais » : on retire ce début et le point final s'ils sont écrits.
    const clean = text.trim().replace(/^je n[’']ai jamais\s*(…|\.\.\.)?\s*/i, '').replace(/[.\s]+$/, '');
    const e = custom.add(clean, 'jamais');
    setError(e);
    haptic(e ? 'warning' : 'success');
    if (!e) setText('');
  };
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <Page title={S.mineTitle} sub={S.mineCount(custom.cards.length)} onQuit={onBack} foot={<Rock label={S.finish} icon="check" onPress={onBack} testID="custom-done" />}>
        <Stone style={{ gap: 11 }}>
          <H size={22} color="#C41F4F">{S.never}</H>
          <TextInput value={text} onChangeText={(v) => { setText(v); setError(null); }} onSubmitEditing={submit} submitBehavior="submit" placeholder={S.placeholder} placeholderTextColor="#6B8A7C" maxLength={CUSTOM_LENGTH} accessibilityLabel={S.never} returnKeyType="done" style={styles.input} testID="custom-input" />
          {error ? <P style={{ color: '#B01038' }}>{S.errors[error]}</P> : null}
          <Rock small label={S.add} icon="plus" onPress={submit} disabled={text.trim().length === 0} testID="custom-add" />
          <P style={{ fontSize: 15, lineHeight: 19 }}>{S.mineHelp}</P>
        </Stone>
        {custom.cards.length === 0 ? <View style={{ alignItems: 'center', gap: 4 }}><Toucan size={120} /><P center>{S.empty}</P></View> : null}
        {[...custom.cards].reverse().map((c) => (
          <View key={c.id} style={styles.mine}><P style={{ flex: 1 }}>{typo(c.text)}</P><Tap onPress={() => custom.remove(c.id)} label={S.remove(c.text)} style={styles.trash} testID="custom-remove"><Icon name="trash" size={23} color="#B01038" weight={3} /></Tap></View>
        ))}
      </Page>
    </KeyboardAvoidingView>
  );
}

/** Une ou plusieurs personnes tombent dans le lagon. */
export function SplashScreen({ state, dispatch, onQuit, onRules }: PlayProps) {
  const { width, height } = useWindowDimensions();
  const fallen = state.out.at(-1)!.map((id) => playerOf(state, id));
  const size = Math.min(130, (Math.min(width, 540) - 40) / Math.min(4, fallen.length) - 12, height * 0.17);
  return (
    <Page title={S.splash} onQuit={onQuit} onRules={onRules} center foot={<><Rock label={S.goOn} icon="forward" onPress={() => dispatch({ t: 'continue' })} testID="go-on" /><Rock small tone="sable" label={S.wrong} icon="replay" onPress={() => dispatch({ t: 'annule' })} testID="undo" /></>}>
      <Animated.View entering={FadeInDown.duration(380).springify().damping(11)} style={{ alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginBottom: -size * 0.3 }}>{fallen.map((p, i) => <Bobbing key={p.id} by={6} ms={1300 + i * 170}><Face player={p} size={size} ring={T.hibiscus} /></Bobbing>)}</View>
        <Splash size={Math.min(width * 0.86, 340)} />
      </Animated.View>
      <Stone><P center style={{ fontSize: 21, lineHeight: 28 }}>{S.splashText(fallen.map((p) => p.name))}</P></Stone>
    </Page>
  );
}

export function EndScreen({ state, onReplay, onSetup, onQuit, onRules }: PlayProps & { onReplay: () => void; onSetup: () => void }) {
  const { width } = useWindowDimensions();
  const best = winners(state).map((id) => playerOf(state, id));
  const wise = wisest(state).map((id) => playerOf(state, id).name);
  const lives = state.options.mode === 'vies';
  const names = best.map((p) => p.name);
  const title = lives ? S.winLives(names) : S.winPoints(names);
  const size = Math.min(104, (Math.min(width, 540) - 50) / Math.min(4, best.length) - 10);
  return (
    <Page title={S.name} onQuit={onQuit} onRules={onRules} foot={<><Rock label={S.replay} icon="replay" onPress={onReplay} testID="replay" /><Rock small tone="sable" label={S.change} onPress={onSetup} testID="change" /></>}>
      <Animated.View entering={ZoomIn.duration(420)} style={{ alignItems: 'center', gap: 6 }}>
        <Toucan size={118} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: -16 }}>{best.map((p, i) => <Bobbing key={p.id} by={4} ms={1500 + i * 130}><View style={{ alignItems: 'center' }}><Face player={p} size={size} ring={T.mango} /><Txt numberOfLines={1} style={styles.winner}>{p.name}</Txt></View></Bobbing>)}</View>
      </Animated.View>
      <Stone color={T.jungle} edge="#053E2E" style={{ gap: 4 }}>
        <H testID="winner" size={fitFont(title, { width: width - 90, max: 32, min: 20, ratio: 0.6, lines: 2 })} color={T.sand}>{title}</H>
        {wise.length ? <P center style={{ color: '#CFF3E6', fontSize: 16.5 }}>{S.wise(wise)}</P> : null}
      </Stone>
      <Stone style={{ gap: 7 }}>
        {ranking(state).map(({ id, rank }) => {
          const p = playerOf(state, id);
          return (
            <View key={id} style={styles.row}><Txt style={{ width: 28, fontFamily: T.title, fontSize: 21, color: '#C41F4F' }}>{rank}</Txt><Face player={p} size={42} /><P style={{ flex: 1 }}>{p.name}</P>{lives ? <View style={{ flexDirection: 'row', gap: 2 }}>{Array.from({ length: state.options.lives }, (_, i) => <Coconut key={i} size={20} full={i < state.scores[id]!} />)}</View> : <Txt style={{ fontFamily: T.title, fontSize: 19, color: T.ink }}>{S.points(state.scores[id]!)}</Txt>}</View>
          );
        })}
      </Stone>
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
  winner: { fontFamily: T.text, fontSize: 18, lineHeight: 23, color: T.ink, backgroundColor: '#FFFAEC', borderRadius: 12, paddingHorizontal: 9, marginTop: -7, overflow: 'hidden' },
  tagline: { alignSelf: 'center', backgroundColor: 'rgba(255,241,208,0.86)', borderRadius: 22, borderTopLeftRadius: 17, paddingHorizontal: 16, paddingVertical: 7 },
  corner: { position: 'absolute', left: 12, width: 50, height: 50, borderRadius: 27, borderTopRightRadius: 22, backgroundColor: T.sand, alignItems: 'center', justifyContent: 'center', zIndex: 3 },
  plus: { width: 52, height: 52, borderRadius: 27, borderTopRightRadius: 21, borderWidth: 3, borderStyle: 'dashed', borderColor: T.ink, backgroundColor: 'rgba(255,241,208,0.75)', alignItems: 'center', justifyContent: 'center' },
  tick: { position: 'absolute', right: 2, top: -5, width: 28, height: 28, borderRadius: 14, backgroundColor: T.jungle, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  switch: { width: 68, height: 48, borderRadius: 26, borderTopLeftRadius: 21, backgroundColor: '#C9BFA0', justifyContent: 'center', paddingHorizontal: 5 },
  input: { minHeight: 54, borderRadius: 27, borderTopLeftRadius: 21, backgroundColor: '#fff', paddingHorizontal: 18, fontFamily: T.text, fontSize: 18, color: T.ink },
  mine: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: T.sand, borderRadius: 28, borderTopRightRadius: 22, paddingLeft: 18, paddingRight: 6, minHeight: 56, paddingVertical: 4 },
  trash: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
