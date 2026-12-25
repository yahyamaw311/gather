import { useMemo, useState } from 'react';
import { StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp, interpolate, useAnimatedStyle, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';

import type { GameSounds } from '@/core/audio/useGameSounds';
import { haptic } from '@/core/haptics';
import { Avatar } from '@/core/players/Avatar';
import type { Player } from '@/core/players/types';
import type { Setup } from '@/core/session/setup';
import { useTicker } from '@/core/session/useTicker';
import { clock } from '@/core/time';
import { ArtSlot } from '@/core/ui/ArtSlot';
import { HoldSecret } from '@/core/ui/HoldSecret';
import { Icon } from '@/core/ui/icons';
import { useEnter, useLoop } from '@/core/ui/motion';
import { Tap } from '@/core/ui/Tap';
import { fitFont, Txt } from '@/core/ui/Txt';
import { tally } from '@/core/vote';
import { listNames } from '@/i18n';
import { Flicker, LineupWall, MaskMan, SwingLamp } from './art';
import { CATEGORIES, categoryLabel } from './content/words';
import { alive, candidates, currentPlayer, isImpostor, maxImpostors, speakers, type Action, type Options, type State } from './logic/engine';
import type { sounds as bank } from './sounds';
import { S } from './strings';
import { T } from './theme';
import { Body, Choice, CutPlate, Head, NeonButton, Page, Suspect, TopBar } from './ui';

type Sounds = GameSounds<typeof bank>;

export interface PlayProps {
  state: State;
  dispatch: (a: Action) => void;
  sounds: Sounds;
  onQuit: () => void;
  onRules: () => void;
  resumed: boolean;
}

function Wall({ floor }: { floor?: number }) {
  const { width, height } = useWindowDimensions();
  return <LineupWall width={width} height={height} floor={floor} />;
}

const nameOf = (s: State, id: string) => s.players.find((p) => p.id === id)?.name ?? '';
const playerOf = (s: State, id: string) => s.players.find((p) => p.id === id)!;

// --- Titre ---------------------------------------------------------------------------------------
export function TitleScreen({ canResume, onPlay, onResume, onRules, onQuit }: { canResume: boolean; onPlay: () => void; onResume: () => void; onRules: () => void; onQuit: () => void }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const art = Math.min(width * 0.82, height * 0.4);
  const breathe = useLoop(2600);
  const man = useAnimatedStyle(() => ({ transform: [{ translateY: breathe.value * 5 }, { rotate: `${(breathe.value - 0.5) * 1.6}deg` }] }));
  return (
    <View style={styles.fill}>
      <ArtSlot slot="hero.imposteur" style={StyleSheet.absoluteFill}><LineupWall width={width} height={height} floor={0.72} /></ArtSlot>
      <Tap onPress={onQuit} label={S.hub} style={[styles.corner, { top: insets.top + 6 }]} testID="quit"><Icon name="back" size={28} color={T.white} /></Tap>
      <View style={[styles.title, { paddingTop: insets.top + 54, paddingBottom: insets.bottom + 20 }]}>
        <Flicker>
          <View style={styles.sign} accessible accessibilityRole="header" accessibilityLabel={S.name}>
            <Txt style={[styles.logoTop, { fontSize: Math.min(112, width * 0.27), lineHeight: Math.min(112, width * 0.27) * 0.96 }]}>{S.logo[0]}</Txt>
            <Txt style={[styles.logoBottom, { fontSize: Math.min(92, width * 0.22), lineHeight: Math.min(92, width * 0.22) * 1.02 }]}>{S.logo[1]}</Txt>
          </View>
        </Flicker>
        <Txt style={styles.tagline}>{S.tagline}</Txt>
        <View style={styles.titleArt}>
          <Animated.View style={man}>
            <ArtSlot slot="imposteur.masque" fit="contain" style={{ width: art, height: art * 1.15 }}><MaskMan size={art} /></ArtSlot>
          </Animated.View>
        </View>
        <View style={styles.titleButtons}>
          {canResume ? <NeonButton label={S.resume} onPress={onResume} icon="play" sound="neon" testID="resume" /> : null}
          <NeonButton label={S.play} onPress={onPlay} tone={canResume ? 'dark' : 'neon'} sound="neon" testID="play" />
          <NeonButton label={S.rules} onPress={onRules} tone="dark" icon="help" testID="rules" />
        </View>
      </View>
    </View>
  );
}

// --- Préparation -----------------------------------------------------------------------------------
export function SetupScreen({ setup, onStart, onBack, onManage }: { setup: Setup<Options>; onStart: () => void; onBack: () => void; onManage: () => void }) {
  const { options: o, setOption } = setup;
  const max = maxImpostors(setup.count);
  const impostors = Math.min(o.impostors, max);
  const { width } = useWindowDimensions();
  const cell = Math.min(104, (Math.min(width, 560) - 36 - 24) / 3.4);
  const toggleCategory = (id: string) => {
    const next = o.categories.includes(id) ? o.categories.filter((c) => c !== id) : [...o.categories, id];
    setOption('categories', next.length === CATEGORIES.length ? [] : next);
  };
  return (
    <Page
      backdrop={<Wall floor={0.36} />}
      bar={<TopBar title={S.setupTitle} sub={setup.valid ? S.setupCount(setup.count) : setup.missing ? S.needMore(setup.missing) : S.tooMany(setup.tooMany)} onQuit={onBack} />}
      foot={<NeonButton label={S.start} onPress={onStart} disabled={!setup.valid} icon="play" sound="neon" testID="start" />}
    >
      <Animated.ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -18 }} contentContainerStyle={{ paddingHorizontal: 18, gap: 8, alignItems: 'flex-end', minHeight: cell * 1.62 }}>
        {setup.group.map((p, i) => (
          <Tap key={p.id} onPress={() => setup.toggle(p.id)} role="checkbox" checked={setup.isIn(p.id)} label={p.name} hapticKind="select">
            <Suspect player={p} width={cell} lit={setup.isIn(p.id)} tone={i} />
          </Tap>
        ))}
        <Tap onPress={onManage} label={S.manage} style={{ width: cell, height: cell * 1.5 }} testID="manage">
          <CutPlate fill="#1D070D" stroke={T.bloodSoft} style={styles.addSuspect}>
            <Icon name="plus" size={32} color={T.pink} weight={3} />
            <Txt style={styles.addText}>{S.manage}</Txt>
          </CutPlate>
        </Tap>
      </Animated.ScrollView>
      <Choice label={S.impostors} value={impostors} onChange={(v) => setOption('impostors', v)} options={Array.from({ length: max }, (_, i) => ({ value: i + 1, label: String(i + 1) }))} />
      <Choice label={S.hint} value={o.hint} onChange={(v) => setOption('hint', v)} options={(['aucun', 'categorie', 'indice'] as const).map((v) => ({ value: v, label: S.hints[v] }))} />
      <Choice label={S.end} value={o.endMode} onChange={(v) => setOption('endMode', v)} options={(['elimination', 'unique'] as const).map((v) => ({ value: v, label: S.ends[v] }))} help={S.endHelp[o.endMode]} />
      <Choice label={S.vote} value={o.voteMode} onChange={(v) => setOption('voteMode', v)} options={(['secret', 'leve'] as const).map((v) => ({ value: v, label: S.votes[v] }))} />
      <Choice label={S.clueRounds} value={o.clueRounds} onChange={(v) => setOption('clueRounds', v)} options={[1, 2, 3].map((v) => ({ value: v, label: String(v) }))} />
      <Choice label={S.debate} value={o.debateSeconds} onChange={(v) => setOption('debateSeconds', v)} options={[60, 120, 180, 300].map((v) => ({ value: v, label: `${v / 60} min` }))} />
      <View style={{ gap: 7 }}>
        <Txt style={styles.catLabel}>{S.categories.toUpperCase()}</Txt>
        <View style={styles.cats}>
          <CategoryChip label={S.allCategories} on={o.categories.length === 0} onPress={() => setOption('categories', [])} />
          {CATEGORIES.map((c) => <CategoryChip key={c.id} label={c.label} on={o.categories.includes(c.id)} onPress={() => toggleCategory(c.id)} />)}
        </View>
      </View>
    </Page>
  );
}

function CategoryChip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Tap onPress={onPress} role="checkbox" checked={on} label={label} hapticKind="select">
      <CutPlate cut={9} fill={on ? T.neon : '#1D070D'} stroke={on ? '#FFB3BA' : '#5A1722'} style={styles.chip}>
        <Txt style={[styles.chipText, { color: on ? T.black : T.white }]}>{label}</Txt>
      </CutPlate>
    </Tap>
  );
}

// --- Distribution secrète --------------------------------------------------------------------------
export function DealScreen({ state, dispatch, sounds, onQuit, onRules }: PlayProps) {
  const id = currentPlayer(state)!;
  const player = playerOf(state, id);
  const [seen, setSeen] = useState(false);
  const { width, height } = useWindowDimensions();
  const w = Math.min(width - 36, 520);
  const h = Math.min(height * 0.46, 420);
  return (
    <Page
      backdrop={<Wall floor={0.86} />}
      bar={<TopBar title={S.pass} sub={`${state.turn + 1} / ${state.players.length}`} onQuit={onQuit} onRules={onRules} />}
      foot={<NeonButton label={state.turn + 1 < state.players.length ? S.next : S.allSeen} disabled={!seen} onPress={() => dispatch({ t: 'vu' })} icon="check" testID="next" />}
      center
    >
      <Animated.View entering={FadeInDown.duration(300)} style={{ alignItems: 'center' }}>
        <Suspect player={player} width={118} tone={state.turn} />
      </Animated.View>
      <HoldSecret
        label={S.holdA11y}
        onReveal={() => { setSeen(true); sounds.play('neon'); }}
        style={{ width: w, height: h, alignSelf: 'center' }}
      >
        {(held, progress) => <Mirror held={held} progress={progress} width={w} height={h} state={state} id={id} />}
      </HoldSecret>
    </Page>
  );
}

/** Miroir sans tain : opaque tant qu'on ne le touche pas. */
function Mirror({ held, progress, width, height, state, id }: { held: boolean; progress: import('react-native-reanimated').SharedValue<number>; width: number; height: number; state: State; id: string }) {
  const sheen = useLoop(3800, { rest: 0.4 });
  const glint = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(sheen.value, [0, 1], [-width * 0.5, width * 0.9]) }, { rotate: '18deg' }] }));
  const text = useAnimatedStyle(() => ({ transform: [{ scale: 0.92 + progress.value * 0.08 }] }));
  const guilty = isImpostor(state, id);
  const word = guilty ? S.impostor : state.secret.word;
  const others = state.impostors.length - 1;
  return (
    <View style={[styles.mirror, { width, height, borderColor: held ? T.neon : '#5B4146' }, held && styles.mirrorOn]}>
      {held ? (
        <Animated.View style={[styles.mirrorInner, text]}>
          <Txt style={styles.secretKicker}>{guilty ? S.youAre : S.theWord}</Txt>
          <Txt testID="secret" numberOfLines={2} style={[styles.secretWord, { fontSize: fitFont(word, { width: width - 50, max: 76, ratio: 0.57, lines: 2 }) }]}>{word.toUpperCase()}</Txt>
          {guilty ? (
            <View style={{ alignItems: 'center', gap: 4 }}>
              {state.options.hint === 'aucun' ? <Body center>{S.noHelp}</Body> : null}
              {state.options.hint === 'categorie' ? <Body center>{`${S.categoryIs} : ${categoryLabel(state.secret.category)}`}</Body> : null}
              {state.options.hint === 'indice' ? <Body center>{`${S.hintIs} : ${state.secret.hint}`}</Body> : null}
              {others > 0 ? <Body center style={{ color: T.pink }}>{S.others(others)}</Body> : null}
            </View>
          ) : <Body center>{`${S.categoryIs} : ${categoryLabel(state.secret.category)}`}</Body>}
          <Txt style={styles.mirrorHint}>{S.release}</Txt>
        </Animated.View>
      ) : (
        <View style={styles.mirrorInner}>
          <Animated.View style={[styles.glint, { height: height * 1.7, top: -height * 0.35 }, glint]} />
          <Svg width={84} height={84} viewBox="0 0 84 84">
            <Circle cx={42} cy={42} r={38} fill="none" stroke={T.pink} strokeWidth={3} strokeDasharray="10 8" />
            <Path d="M31 64V34a5 5 0 0 1 10 0V26a5 5 0 0 1 10 0v10a5 5 0 0 1 9 2v12c0 12-6 18-16 18-6 0-10-2-13-4Z" fill={T.pink} />
          </Svg>
          <Txt style={styles.holdText}>{S.hold}</Txt>
        </View>
      )}
    </View>
  );
}

// --- Tour d'indices ---------------------------------------------------------------------------------
export function CluesScreen({ state, dispatch, onQuit, onRules }: PlayProps) {
  const { width, height } = useWindowDimensions();
  const order = speakers(state);
  const id = currentPlayer(state)!;
  const queue = [...order.slice(state.turn + 1), ...order.slice(0, state.turn)].slice(0, 5);
  const last = state.turn + 1 >= order.length && state.clueRound >= state.options.clueRounds;
  return (
    <Page
      backdrop={<><Wall floor={0.72} /><SwingLamp width={width} height={height * 0.74} /></>}
      bar={<TopBar title={S.clueTitle} sub={S.clueRound(state.clueRound, state.options.clueRounds)} onQuit={onQuit} onRules={onRules} />}
      foot={<NeonButton label={last ? S.debateTitle : S.clueDone} onPress={() => dispatch({ t: 'indice' })} icon="forward" testID="clue-next" />}
      center
    >
      <Animated.View key={id + state.clueRound} entering={ZoomIn.duration(260)} style={{ alignItems: 'center', gap: 10, marginTop: 40 }}>
        <Suspect player={playerOf(state, id)} width={Math.min(190, width * 0.46)} tone={state.players.findIndex((p) => p.id === id)} />
        <Head style={{ textAlign: 'center' }}>{S.clueTurn(nameOf(state, id))}</Head>
        <Body center style={{ maxWidth: 340 }}>{S.clueHelp}</Body>
      </Animated.View>
      <View style={styles.queue}>
        <Txt style={styles.queueLabel}>{S.upNext.toUpperCase()}</Txt>
        {queue.map((q) => <Suspect key={q} player={playerOf(state, q)} width={54} lit={false} tone={2} />)}
      </View>
    </Page>
  );
}

// --- Débat minuté -----------------------------------------------------------------------------------
export function DebateScreen({ state, dispatch, sounds, onQuit, onRules, resumed }: PlayProps) {
  const [paused, setPaused] = useState(resumed);
  const { width, height } = useWindowDimensions();
  const left = state.remaining;
  const hot = left <= 10;
  useTicker(!paused, () => {
    dispatch({ t: 'tick' });
    if (left <= 11 && left > 1) {
      sounds.play('heartbeat');
      haptic('medium');
    } else if (left % 30 === 1) sounds.play('tick');
  });
  const size = Math.min(width - 60, height * 0.42, 360);
  const r = size / 2 - 16;
  const around = 2 * Math.PI * r;
  const part = Math.min(1, left / state.options.debateSeconds);
  const beat = useLoop(500, { active: hot && !paused, rest: 0 });
  const pulse = useAnimatedStyle(() => ({ transform: [{ scale: 1 + beat.value * 0.045 }] }));
  const people = alive(state);
  return (
    <Page
      backdrop={<Wall floor={0.9} />}
      bar={<TopBar title={S.debateTitle} sub={paused ? S.paused : S.debateHelp} onQuit={onQuit} onRules={onRules} />}
      foot={
        <>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <NeonButton label={paused ? S.go : S.pause} icon={paused ? 'play' : 'pause'} tone="dark" onPress={() => setPaused(!paused)} small style={{ flex: 1 }} testID="pause" />
            <NeonButton label={S.more} small tone="dark" onPress={() => dispatch({ t: 'temps', seconds: 30 })} style={{ flex: 1 }} />
          </View>
          <NeonButton label={S.toVote} onPress={() => dispatch({ t: 'finDebat' })} icon="forward" testID="to-vote" />
        </>
      }
      center
    >
      <Animated.View style={[{ alignSelf: 'center', width: size, height: size, alignItems: 'center', justifyContent: 'center' }, pulse]}>
        <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
          <Circle cx={size / 2} cy={size / 2} r={r} fill="rgba(11,4,6,0.78)" stroke="#3D0A14" strokeWidth={14} />
          <G transform={`rotate(-90 ${size / 2} ${size / 2})`}>
            <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={T.neon} strokeOpacity={0.3} strokeWidth={24} strokeDasharray={`${around * part} ${around}`} />
            <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={hot ? '#fff' : '#FF6F80'} strokeWidth={9} strokeLinecap="round" strokeDasharray={`${around * part} ${around}`} />
          </G>
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <Line key={i} x1={size / 2 + Math.cos(a) * (r - 20)} y1={size / 2 + Math.sin(a) * (r - 20)} x2={size / 2 + Math.cos(a) * (r - 30)} y2={size / 2 + Math.sin(a) * (r - 30)} stroke={T.pink} strokeWidth={3} />;
          })}
        </Svg>
        <Txt style={[styles.time, { fontSize: size * 0.33, lineHeight: size * 0.36 }, hot && { color: '#fff' }]} accessibilityRole="timer">{clock(left)}</Txt>
      </Animated.View>
      <View style={styles.people}>
        {people.map((id, i) => people.length > 6
          ? <Avatar key={id} avatar={playerOf(state, id).avatar} color={playerOf(state, id).color} size={44} />
          : <Suspect key={id} player={playerOf(state, id)} width={62} tone={i} />)}
      </View>
    </Page>
  );
}

// --- Vote ---------------------------------------------------------------------------------------------
export function VoteScreen(props: PlayProps) {
  return props.state.options.voteMode === 'secret' ? <SecretVote key={props.state.turn} {...props} /> : <HandsVote {...props} />;
}

function Grid({ state, ids, selected, onSelect }: { state: State; ids: string[]; selected: string | null; onSelect: (id: string) => void }) {
  const { width } = useWindowDimensions();
  const cols = ids.length > 6 ? 4 : 3;
  const w = (Math.min(width, 560) - 36 - (cols - 1) * 8) / cols;
  return (
    <View style={styles.grid}>
      {ids.map((id) => (
        <Tap key={id} onPress={() => onSelect(id)} role="radio" selected={selected === id} checked={selected === id} label={nameOf(state, id)} testID={`vote-${nameOf(state, id)}`}>
          <Suspect player={playerOf(state, id)} width={Math.min(w, 128)} lit={selected === null || selected === id} target={selected === id} tone={state.players.findIndex((p) => p.id === id)} />
        </Tap>
      ))}
    </View>
  );
}

function SecretVote({ state, dispatch, sounds, onQuit, onRules }: PlayProps) {
  const id = currentPlayer(state)!;
  const [ready, setReady] = useState(false);
  const [target, setTarget] = useState<string | null>(null);
  const voter = playerOf(state, id);
  const sub = state.runoff ? S.runoff : `${state.turn + 1} / ${alive(state).length}`;
  if (!ready) {
    return (
      <Page
        backdrop={<Wall floor={0.74} />}
        bar={<TopBar title={S.voteTitle} sub={sub} onQuit={onQuit} onRules={onRules} />}
        foot={<NeonButton label={S.ready(voter.name)} onPress={() => setReady(true)} icon="eye" testID="ready" />}
        center
      >
        <View style={{ alignItems: 'center', gap: 10 }}>
          <Body center style={{ fontSize: 21 }}>{S.pass}</Body>
          <Head style={{ textAlign: 'center', fontSize: 52, lineHeight: 56 }}>{voter.name.toUpperCase()}</Head>
          <Suspect player={voter} width={170} tone={state.turn} />
        </View>
      </Page>
    );
  }
  return (
    <Page
      backdrop={<Wall floor={0.92} />}
      bar={<TopBar title={S.voteTitle} sub={voter.name} onQuit={onQuit} onRules={onRules} />}
      foot={
        <>
          <NeonButton label={S.voteFor} disabled={target === null} icon="check" sound="vote" onPress={() => dispatch({ t: 'vote', target })} testID="vote-ok" />
          <NeonButton label={S.abstain} tone="dark" onPress={() => { sounds.play('vote'); dispatch({ t: 'vote', target: null }); }} testID="vote-blank" />
        </>
      }
      center
    >
      <Grid state={state} ids={candidates(state, id)} selected={target} onSelect={setTarget} />
    </Page>
  );
}

function HandsVote({ state, dispatch, onQuit, onRules }: PlayProps) {
  const [target, setTarget] = useState<string | null>(null);
  return (
    <Page
      backdrop={<Wall floor={0.92} />}
      bar={<TopBar title={S.voteTitle} sub={state.runoff ? S.runoff : undefined} onQuit={onQuit} onRules={onRules} />}
      foot={
        <>
          <NeonButton label={S.voteFor} disabled={target === null} icon="check" sound="vote" onPress={() => dispatch({ t: 'mainLevee', target })} testID="vote-ok" />
          <NeonButton label={S.tie} tone="dark" onPress={() => dispatch({ t: 'mainLevee', target: null })} testID="vote-tie" />
        </>
      }
    >
      <Body center>{S.showHands}</Body>
      <Grid state={state} ids={candidates(state)} selected={target} onSelect={setTarget} />
    </Page>
  );
}

// --- Dépouillement --------------------------------------------------------------------------------------
export function CountScreen({ state, dispatch, sounds, onQuit, onRules }: PlayProps) {
  const { counts } = tally(state.votes);
  const max = Math.max(1, ...Object.values(counts));
  const ids = alive(state).filter((id) => (counts[id] ?? 0) > 0).sort((a, b) => (counts[b] ?? 0) - (counts[a] ?? 0));
  const again = state.runoff !== null;
  const message = state.accused ? S.accusedIs(nameOf(state, state.accused)) : ids.length === 0 && state.options.voteMode === 'secret' ? S.noVote : again ? S.tieNobody : S.tieAgain;
  return (
    <Page
      backdrop={<Wall floor={0.84} />}
      bar={<TopBar title={S.countTitle} sub={again ? S.runoff : undefined} onQuit={onQuit} onRules={onRules} />}
      foot={<NeonButton label={state.accused ? S.showId : again ? S.carryOn : S.toRunoff} icon="forward" onPress={() => { if (state.accused) sounds.play('siren'); dispatch({ t: 'suite' }); }} testID="continue" />}
      center
    >
      {state.accused ? (
        <Animated.View entering={ZoomIn.delay(ids.length * 160).duration(300)} style={{ alignItems: 'center' }}>
          <Suspect player={playerOf(state, state.accused)} width={150} target tone={1} />
        </Animated.View>
      ) : <Scales />}
      <Head style={{ textAlign: 'center' }}>{message}</Head>
      <View style={{ gap: 9 }}>
        {ids.map((id, i) => (
          <Animated.View key={id} entering={FadeInUp.delay(i * 140).duration(260)} style={styles.countRow}>
            <Txt style={styles.countName} numberOfLines={1}>{nameOf(state, id)}</Txt>
            <View style={styles.countTrack}><CountBar part={(counts[id] ?? 0) / max} delay={i * 140} hot={id === state.accused} /></View>
            <Txt style={styles.countValue} accessibilityLabel={S.votesOf(counts[id] ?? 0)}>{counts[id]}</Txt>
          </Animated.View>
        ))}
      </View>
    </Page>
  );
}

function CountBar({ part, delay, hot }: { part: number; delay: number; hot: boolean }) {
  const t = useEnter(650, delay + 150);
  const style = useAnimatedStyle(() => ({ width: `${Math.max(4, part * 100 * t.value)}%` }));
  return <Animated.View style={[{ height: 24, backgroundColor: hot ? T.neon : T.bloodSoft }, style]} />;
}

function Scales() {
  const t = useLoop(1900);
  const beam = useAnimatedStyle(() => ({ transform: [{ rotate: `${(t.value - 0.5) * 10}deg` }] }));
  return (
    <View style={{ alignSelf: 'center', width: 220, height: 170, alignItems: 'center' }}>
      <Svg width={220} height={170} viewBox="0 0 220 170" style={StyleSheet.absoluteFill}>
        <Path d="M106 34h8v112h-8ZM70 146h80l10 16H60Z" fill={T.bloodSoft} /><Circle cx={110} cy={30} r={11} fill={T.neon} />
      </Svg>
      <Animated.View style={[{ width: 220, height: 130, transformOrigin: '110px 30px' }, beam]}>
        <Svg width={220} height={130} viewBox="0 0 220 130">
          <Rect x={24} y={26} width={172} height={8} fill={T.white} />
          <Path d="M28 34L6 84H54ZM192 34L166 84H214Z" fill="none" stroke={T.pink} strokeWidth={2.5} />
          <Path d="M2 84H58C56 100 46 106 30 106C14 106 4 100 2 84ZM162 84H218C216 100 206 106 190 106C174 106 164 100 162 84Z" fill={T.neon} />
        </Svg>
      </Animated.View>
    </View>
  );
}

// --- Révélation de l'identité ------------------------------------------------------------------------
export function IdentityScreen({ state, dispatch, onQuit, onRules }: PlayProps) {
  const { width, height } = useWindowDimensions();
  const guilty = isImpostor(state, state.accused!);
  const player = playerOf(state, state.accused!);
  const drop = useEnter(900, 700);
  const w = Math.min(230, width * 0.55, height * 0.3);
  const mask = useAnimatedStyle(() => ({
    opacity: interpolate(drop.value, [0, 0.75, 1], [1, 1, 0]),
    transform: [{ translateY: drop.value * drop.value * 260 }, { rotate: `${drop.value * 70}deg` }],
  }));
  const text = useAnimatedStyle(() => ({ opacity: interpolate(drop.value, [0.6, 1], [0, 1]), transform: [{ scale: interpolate(drop.value, [0.6, 1], [1.5, 1], 'clamp') }] }));
  return (
    <Page
      backdrop={<><Wall floor={0.76} /><SwingLamp width={width} height={height * 0.8} /></>}
      bar={<TopBar title={S.showId} onQuit={onQuit} onRules={onRules} />}
      foot={<NeonButton label={S.carryOn} onPress={() => dispatch({ t: 'suite' })} icon="forward" testID="continue" />}
      center
    >
      <View style={{ alignItems: 'center', marginTop: 30 }}>
        <Suspect player={player} width={w} tone={1} />
        <Animated.View style={[{ position: 'absolute', top: -w * 0.02 }, mask]}>
          <Svg width={w * 0.8} height={w * 0.8} viewBox="0 0 100 100">
            <Path d="M10 34C10 6 90 6 90 34C90 74 66 98 50 98C34 98 10 74 10 34Z" fill={T.white} />
            <Path d="M24 44Q35 34 44 44M56 44Q65 34 76 44" stroke={T.black} strokeWidth={5} fill="none" strokeLinecap="round" />
            <Path d="M38 72Q50 79 62 72" stroke={T.black} strokeWidth={4} fill="none" strokeLinecap="round" />
          </Svg>
        </Animated.View>
      </View>
      <Animated.View style={[{ alignItems: 'center' }, text]}>
        <Body center style={{ fontSize: 21 }}>{S.was(player.name)}</Body>
        <Txt style={[styles.verdict, { color: guilty ? T.neon : T.white, fontSize: fitFont(guilty ? S.guilty : S.innocent, { width: width - 44, max: 64, min: 34, ratio: 0.52 }) }]} testID="identity" numberOfLines={1}>{(guilty ? S.guilty : S.innocent).toUpperCase()}</Txt>
      </Animated.View>
    </Page>
  );
}

// --- Dernière chance de l'imposteur ------------------------------------------------------------------
export function GuessScreen({ state, dispatch, onQuit, onRules }: PlayProps) {
  const [text, setText] = useState('');
  const player = playerOf(state, state.accused!);
  const go = () => dispatch({ t: 'devine', text });
  return (
    <Page
      backdrop={<Wall floor={0.6} />}
      bar={<TopBar title={S.guessTitle} sub={`${S.categoryIs} : ${categoryLabel(state.secret.category)}`} onQuit={onQuit} onRules={onRules} />}
      foot={<NeonButton label={S.guessGo} onPress={go} icon="check" sound="neon" testID="guess-ok" />}
      center
    >
      <View style={{ alignItems: 'center' }}><Suspect player={player} width={140} tone={1} /></View>
      <Body center style={{ fontSize: 20 }}>{S.guessHelp(player.name)}</Body>
      <TextInput
        value={text} onChangeText={setText} onSubmitEditing={go} placeholder={S.guessPlaceholder} placeholderTextColor="#8D6A70"
        autoCorrect={false} autoCapitalize="none" maxLength={30} style={styles.input} accessibilityLabel={S.guessPlaceholder}
        maxFontSizeMultiplier={1.25} testID="guess"
      />
    </Page>
  );
}

export function AnswerScreen({ state, dispatch, onQuit, onRules }: PlayProps) {
  const { width } = useWindowDimensions();
  const right = state.guess?.right ?? false;
  return (
    <Page
      backdrop={<Wall floor={0.86} />}
      bar={<TopBar title={S.guessTitle} onQuit={onQuit} onRules={onRules} />}
      foot={
        <>
          <NeonButton label={S.carryOn} onPress={() => dispatch({ t: 'suite' })} icon="forward" testID="continue" />
          {!right && state.guess?.text ? <NeonButton label={S.guessAccept} small tone="dark" onPress={() => dispatch({ t: 'accepte' })} /> : null}
        </>
      }
      center
    >
      <View style={{ alignItems: 'center' }}><Suspect player={playerOf(state, state.accused!)} width={120} lit={right} target={!right} tone={1} /></View>
      <Head style={{ textAlign: 'center', color: right ? T.neon : T.white, fontSize: 46, lineHeight: 50 }}>{right ? S.guessRight : S.guessWrong}</Head>
      <Body center>{S.guessSaid(state.guess?.text ?? '')}</Body>
      <NeonWord word={state.secret.word} width={Math.min(width, 560) - 36} />
    </Page>
  );
}

function NeonWord({ word, width }: { word: string; width: number }) {
  return (
    <Animated.View entering={FadeIn.delay(250).duration(300)} style={{ alignItems: 'center', gap: 6 }}>
      <Txt style={styles.secretKicker}>{S.wordWas}</Txt>
      <Flicker>
        <View style={styles.wordSign}>
          <Txt style={[styles.secretWord, { fontSize: fitFont(word, { width: width - 60, max: 60, ratio: 0.57 }) }]}>{word.toUpperCase()}</Txt>
        </View>
      </Flicker>
    </Animated.View>
  );
}

// --- Fin -----------------------------------------------------------------------------------------------
export function EndScreen({ state, onReplay, onSetup, onQuit, onRules }: PlayProps & { onReplay: () => void; onSetup: () => void }) {
  const { width } = useWindowDimensions();
  const crew = state.winner === 'innocents';
  const w = Math.min(92, (Math.min(width, 560) - 36 - 24) / 4);
  const ordered = useMemo<Player[]>(() => [...state.players].sort((a, b) => Number(isImpostor(state, b.id)) - Number(isImpostor(state, a.id))), [state]);
  return (
    <Page
      backdrop={<Wall floor={0.9} />}
      bar={<TopBar title={S.name} onQuit={onQuit} onRules={onRules} />}
      foot={
        <>
          <NeonButton label={S.replay} onPress={onReplay} icon="replay" sound="neon" testID="replay" />
          <NeonButton label={S.change} onPress={onSetup} tone="dark" testID="change" />
        </>
      }
      center
    >
      <Animated.View entering={ZoomIn.duration(380)} style={{ alignItems: 'center', gap: 6 }}>
        <Txt style={[styles.verdict, { color: crew ? T.white : T.neon, fontSize: 44, lineHeight: 47 }]} testID="winner">{(crew ? S.winCrew : S.winImpostor).toUpperCase()}</Txt>
        <Body center>{S.reasons[state.reason ?? 'demasque']}</Body>
      </Animated.View>
      <NeonWord word={state.secret.word} width={Math.min(width, 560) - 36} />
      <View style={[styles.grid, { justifyContent: 'center' }]}>
        {ordered.map((p, i) => {
          const guilty = isImpostor(state, p.id);
          return (
            <Animated.View key={p.id} entering={FadeInUp.delay(300 + i * 70).duration(280)}>
              {guilty || state.players.length <= 6 ? <Suspect player={p} width={w} lit={guilty || crew} target={guilty} tone={i} /> : <Avatar avatar={p.avatar} color={p.color} size={46} />}
            </Animated.View>
          );
        })}
      </View>
      <Body center style={{ color: T.pink }}>{S.impostorsWere(listNames(state.impostors.map((id) => nameOf(state, id))), state.impostors.length > 1)}</Body>
    </Page>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: T.black },
  corner: { position: 'absolute', left: 8, width: 50, height: 50, alignItems: 'center', justifyContent: 'center', zIndex: 3 },
  title: { flex: 1, alignItems: 'center', paddingHorizontal: 22 },
  sign: { alignItems: 'center', paddingHorizontal: 22, paddingVertical: 6, borderWidth: 4, borderColor: '#FF7C8A', borderRadius: 18, boxShadow: '0px 0px 26px rgba(255,36,64,0.7), inset 0px 0px 18px rgba(255,36,64,0.35)' },
  logoTop: { fontFamily: T.title, color: '#FFE3E5', textShadowColor: T.neon, textShadowRadius: 22, textShadowOffset: { width: 0, height: 0 }, letterSpacing: 6 },
  logoBottom: { fontFamily: T.title, color: T.neon, textShadowColor: T.neon, textShadowRadius: 18, textShadowOffset: { width: 0, height: 0 }, letterSpacing: 3 },
  tagline: { fontFamily: T.bold, fontSize: 18, color: T.white, marginTop: 14, textAlign: 'center' },
  titleArt: { flex: 1, justifyContent: 'flex-end', overflow: 'hidden', alignItems: 'center', minHeight: 60 },
  titleButtons: { alignSelf: 'stretch', gap: 10, maxWidth: 480, width: '100%', marginHorizontal: 'auto' },
  addSuspect: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6, padding: 6 },
  addText: { fontFamily: T.bold, fontSize: 14, color: T.white, textAlign: 'center' },
  catLabel: { fontFamily: T.head, fontSize: 17, color: T.pink, letterSpacing: 1.6 },
  cats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 16 },
  chipText: { fontFamily: T.bold, fontSize: 16 },
  mirror: { borderWidth: 6, overflow: 'hidden', backgroundColor: '#2B1A20' },
  mirrorOn: { backgroundColor: '#12040A', boxShadow: '0px 0px 34px rgba(255,36,64,0.6)' },
  mirrorInner: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 18, gap: 10 },
  glint: { position: 'absolute', left: 0, width: 70, backgroundColor: 'rgba(246,236,234,0.09)' },
  holdText: { fontFamily: T.head, fontSize: 25, color: T.white, textAlign: 'center' },
  secretKicker: { fontFamily: T.head, fontSize: 19, letterSpacing: 2, color: T.pink },
  secretWord: { fontFamily: T.title, color: '#FFE3E5', textAlign: 'center', textShadowColor: T.neon, textShadowRadius: 20, textShadowOffset: { width: 0, height: 0 } },
  mirrorHint: { fontFamily: T.body, fontSize: 15, color: T.grey },
  queue: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 6 },
  queueLabel: { fontFamily: T.head, fontSize: 15, color: T.pink, letterSpacing: 1.4, marginRight: 4 },
  time: { fontFamily: T.title, color: '#FFD5D9', fontVariant: ['tabular-nums'], textShadowColor: T.neon, textShadowRadius: 18, textShadowOffset: { width: 0, height: 0 } },
  people: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  countRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  countName: { width: 92, fontFamily: T.head, fontSize: 20, color: T.white },
  countTrack: { flex: 1, backgroundColor: 'rgba(246,236,234,0.1)' },
  countValue: { width: 34, fontFamily: T.title, fontSize: 28, color: T.white, textAlign: 'right' },
  verdict: { fontFamily: T.title, fontSize: 64, lineHeight: 68, textAlign: 'center' },
  input: { minHeight: 64, borderWidth: 3, borderColor: T.neon, backgroundColor: '#12040A', color: T.white, fontFamily: T.head, fontSize: 28, textAlign: 'center', paddingHorizontal: 14 },
  wordSign: { borderWidth: 3, borderColor: '#FF7C8A', borderRadius: 14, paddingHorizontal: 22, paddingVertical: 8, boxShadow: '0px 0px 20px rgba(255,36,64,0.55)' },
});
