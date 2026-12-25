import { useContext, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, interpolate, SlideInUp, useAnimatedStyle, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { GameSounds } from '@/core/audio/useGameSounds';
import { haptic } from '@/core/haptics';
import type { Player } from '@/core/players/types';
import { CoveredContext } from '@/core/session/covered';
import type { Setup } from '@/core/session/setup';
import { useAppActive } from '@/core/session/useAppActive';
import { useTeamSetup, type TeamOptions } from '@/core/session/useTeamSetup';
import { useTicker } from '@/core/session/useTicker';
import { leaders } from '@/core/teams';
import { ArtSlot } from '@/core/ui/ArtSlot';
import { Icon } from '@/core/ui/icons';
import { useLoop, usePulse } from '@/core/ui/motion';
import { Tap } from '@/core/ui/Tap';
import { fitFont, Txt } from '@/core/ui/Txt';
import { useScreen } from '@/core/ui/useScreen';
import { Drape, Footlights, Hanging, ModeIcon, Pierrot, Theatre } from './art';
import { currentWord, foundCount, isEncore, modeOf, star, teamIndex, totals, type Action, type Options, type State } from './logic/engine';
import type { sounds as bank } from './sounds';
import { S } from './strings';
import { T, TEAMS } from './theme';
import { Choice, H, Header, Medal, P, Page, Plaque, Programme, Ticket, useValance } from './ui';

export type SetupOptions = Options & TeamOptions;
export interface PlayProps {
  state: State;
  dispatch: (a: Action) => void;
  sounds: GameSounds<typeof bank>;
  onQuit: () => void;
  onRules: () => void;
  resumed: boolean;
}
const playerOf = (s: State, id: string): Player => s.players.find((p) => p.id === id)!;

export function TitleScreen({ canResume, onPlay, onResume, onRules, onQuit }: { canResume: boolean; onPlay: () => void; onResume: () => void; onRules: () => void; onQuit: () => void }) {
  const { width, height } = useScreen();
  const insets = useSafeAreaInsets();
  const valance = useValance();
  const t = useLoop(2400);
  const lean = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(t.value, [0, 1], [-14, 14]) }, { rotate: `${interpolate(t.value, [0, 1], [-3, 3])}deg` }] }));
  const w = Math.min(width - 60, 400);
  return (
    <View style={{ flex: 1, zIndex: 0, backgroundColor: T.night }}>
      <ArtSlot slot="hero.mimes" style={StyleSheet.absoluteFill}><Theatre width={width} height={height} valance={valance} /></ArtSlot>
      <Tap onPress={onQuit} label={S.hub} style={[styles.corner, { top: insets.top + 5 }]} testID="quit"><Icon name="back" size={24} color={T.ink} weight={3} /></Tap>
      <View style={{ flex: 1, alignItems: 'center', paddingTop: valance + 16, paddingBottom: insets.bottom + 16 }}>
        <Animated.View entering={SlideInUp.duration(520)}>
          <Hanging width={w} height={Math.min(150, height * 0.2)} rope={20}>
            <Txt accessibilityRole="header" maxFontSizeMultiplier={1} style={{ fontFamily: T.title, color: T.velvet, textAlign: 'center', fontSize: Math.min(w * 0.13, height * 0.066), lineHeight: Math.min(w * 0.155, height * 0.078) }}>{S.name.replace('Trois Coups', '\nTrois Coups').replace(/ \n/, '\n')}</Txt>
          </Hanging>
        </Animated.View>
        <View style={{ flex: 1, justifyContent: 'flex-end' }}><Animated.View style={[{ transformOrigin: 'bottom' }, lean]}><Pierrot size={Math.min(width * 0.52, height * 0.25)} /></Animated.View></View>
        <View style={{ width: '100%', maxWidth: 480, paddingHorizontal: 20, gap: 10, paddingTop: 10 }}>
          <View style={styles.tagline}><P center style={{ color: T.cream }}>{S.tagline}</P></View>
          {canResume ? <Plaque label={S.resume} icon="play" onPress={onResume} testID="resume" /> : null}
          <Plaque label={S.play} quiet={canResume} onPress={onPlay} testID="play" />
          <Plaque quiet label={S.rules} icon="help" onPress={onRules} testID="rules" />
        </View>
      </View>
    </View>
  );
}

export function SetupScreen({ setup, onStart, onBack, onManage }: { setup: Setup<SetupOptions>; onStart: (teams: string[][]) => void; onBack: () => void; onManage: () => void }) {
  const team = useTeamSetup(setup);
  const { options: o, setOption } = setup;
  return (
    <Page title={S.setupTitle} sub={setup.valid ? S.setupCount(setup.count) : S.needMore(setup.missing)} onQuit={onBack} foot={<Plaque label={S.start} onPress={() => onStart(team.teams)} disabled={!team.ready} sound="knock" testID="start" />}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, justifyContent: 'center' }}>
        {setup.group.map((p) => <Tap key={p.id} onPress={() => setup.toggle(p.id)} role="checkbox" checked={setup.isIn(p.id)} label={p.name} hapticKind="select" style={{ opacity: setup.isIn(p.id) ? 1 : 0.35 }}><Medal player={p} size={48} /></Tap>)}
        <Tap onPress={onManage} label={S.manage} style={styles.plus} testID="manage"><Icon name="plus" size={24} color={T.cream} weight={3} /></Tap>
      </View>
      {setup.valid ? team.teams.map((ids, i) => {
        const t = TEAMS[i]!;
        return (
          <View key={t.name} style={styles.box}>
            <View style={styles.boxIn}>
              {ids.map((id) => {
                const p = setup.group.find((x) => x.id === id)!;
                return <Tap key={id} onPress={() => team.move(id)} label={S.move(p.name)} hapticKind="select" style={styles.seat} testID={`move-${p.name}`}><Medal player={p} size={50} /><Txt numberOfLines={1} style={{ fontFamily: T.text, fontSize: 14, color: T.cream }}>{p.name}</Txt></Tap>;
              })}
            </View>
            <View style={[styles.rail, { backgroundColor: t.color }]}><Txt numberOfLines={1} style={{ fontFamily: T.title, fontSize: 20, color: T.cream }}>{S.team(t.name)}</Txt></View>
          </View>
        );
      }) : null}
      <Programme>
        {setup.valid ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><P style={{ flex: 1, fontSize: 15, lineHeight: 19 }}>{team.ready ? S.moveHelp : S.tooSmall}</P><Tap onPress={team.shuffle} label={S.shuffle} style={styles.shuffle} testID="shuffle"><Icon name="shuffle" size={21} color={T.ink} weight={2.8} /><Txt style={{ fontFamily: T.title, fontSize: 17, color: T.ink }}>{S.shuffle}</Txt></Tap></View> : null}
        {setup.valid && team.max > 2 ? <Choice label={S.teamCount} value={team.teams.length} onChange={team.setCount} options={[2, 3, 4].filter((v) => v <= team.max).map((v) => ({ value: v, label: String(v) }))} /> : null}
        <Choice label={S.cards} value={o.cards} onChange={(v) => setOption('cards', v)} options={[20, 30, 40].map((v) => ({ value: v, label: String(v) }))} />
        <Choice label={S.seconds} value={o.seconds} onChange={(v) => setOption('seconds', v)} options={[30, 45, 60].map((v) => ({ value: v, label: S.sec(v) }))} />
      </Programme>
    </Page>
  );
}

/** Rideau fermé : l'annonce de l'acte. */
export function ActScreen({ state, onRaise, onQuit, onRules }: PlayProps & { onRaise: () => void }) {
  const { width } = useScreen();
  const mode = modeOf(state);
  const encore = isEncore(state);
  return (
    <Page closed title={S.name} onQuit={onQuit} onRules={onRules} center foot={<Plaque label={S.raise} icon="up" onPress={onRaise} testID="raise" />}>
      <Animated.View entering={ZoomIn.duration(420)} style={{ alignItems: 'center', gap: 14 }}>
        <ModeIcon mode={mode} size={Math.min(width * 0.38, 170)} />
        <View style={{ alignSelf: 'stretch' }}>
          <Programme style={{ alignItems: 'center', paddingVertical: 20 }}>
            <H size={26} color={T.velvet}>{S.act(state.act)}</H>
            <H testID="act" size={42}>{encore ? S.modes.mime.title : S.modes[mode].title}</H>
            <P center style={{ fontSize: 19, lineHeight: 26 }}>{encore ? S.encoreText : S.modes[mode].text}</P>
          </Programme>
        </View>
      </Animated.View>
    </Page>
  );
}

export function ReadyScreen({ state, dispatch, onQuit, onRules }: PlayProps) {
  const { width, height } = useScreen();
  const i = teamIndex(state);
  const p = playerOf(state, star(state));
  const mode = modeOf(state);
  const size = Math.min(width * 0.42, height * 0.21);
  return (
    <Page title={S.team(TEAMS[i]!.name)} sub={`${S.act(state.act)} · ${S.modes[mode].title}`} onQuit={onQuit} onRules={onRules} center foot={<Plaque label={S.go} icon="play" onPress={() => dispatch({ t: 'go' })} testID="go" />}>
      <Animated.View entering={ZoomIn.duration(380)} style={{ alignItems: 'center', gap: 4 }}>
        <H size={24} color="#FFE2A6">{S.starring}</H>
        <Medal player={p} size={size} />
        <H testID="star" size={fitFont(p.name, { width: width - 80, max: 46, min: 26, ratio: 0.62 })} color={T.cream} style={styles.lit}>{p.name}</H>
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(160).duration(300)}>
        <Programme>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><ModeIcon mode={mode} size={58} /><View style={{ flex: 1 }}><P style={{ fontSize: 19 }}>{S.modes[mode].short}</P><P style={{ color: T.velvet, fontSize: 16 }}>{S.left(state.pile.length)}</P></View></View>
        </Programme>
      </Animated.View>
      <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }}>
        {state.teams.map((_, k) => <View key={k} style={[styles.pill, { backgroundColor: TEAMS[k]!.color, borderColor: k === i ? T.gold : 'transparent' }]}><Txt numberOfLines={1} style={{ fontFamily: T.text, fontSize: 13.5, color: T.cream }}>{TEAMS[k]!.name}</Txt><Txt style={{ fontFamily: T.title, fontSize: 22, color: T.cream }}>{totals(state)[k]}</Txt></View>)}
      </View>
    </Page>
  );
}

export function LiveScreen({ state, dispatch, sounds, onQuit, onRules, resumed }: PlayProps) {
  const { width, height } = useScreen();
  const insets = useSafeAreaInsets();
  const valance = useValance();
  const covered = useContext(CoveredContext);
  const active = useAppActive();
  const [paused, setPaused] = useState(resumed);
  if (!paused && !active) setPaused(true);
  const [bravo, setBravo] = useState(0);
  const jump = usePulse(bravo, 120, 320);
  const last = useRef(0);
  const left = state.remaining;
  useTicker(!paused, () => {
    dispatch({ t: 'tick' });
    if (left <= 11 && left > 1) { sounds.play('tick', 0.9); haptic('light'); }
  });
  const hop = useAnimatedStyle(() => ({ transform: [{ translateY: -26 * jump.value }] }));
  const answer = (t: 'trouve' | 'passe') => {
    const now = Date.now();
    if (now - last.current < 300) return;
    last.current = now;
    if (t === 'trouve') setBravo((n) => n + 1);
    sounds.play(t === 'trouve' ? 'good' : 'error', t === 'trouve' ? 0.95 : 0.5);
    haptic(t === 'trouve' ? 'success' : 'light');
    dispatch({ t });
  };
  const word = currentWord(state);
  const mode = modeOf(state);
  const hot = left <= 10;
  const hidden = paused || covered || !word;
  const w = Math.min(width - 44, 460);
  const cardH = Math.min(230, height * 0.29);
  const tickets = Math.min(width, 520) - 32;
  return (
    <View style={{ flex: 1, zIndex: 0, backgroundColor: T.night }}>
      <View style={{ ...StyleSheet.absoluteFill, zIndex: -1 }}><Theatre width={width} height={height} valance={valance} /></View>
      <Header title={S.modes[mode].title} sub={`${S.team(TEAMS[teamIndex(state)]!.name)} · ${S.leftShort(state.pile.length)}`} onQuit={onQuit} onRules={onRules} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'space-between' }}>
        {hidden ? (
          <View style={{ width: w, marginTop: 40 }}><Programme style={{ paddingVertical: 20 }}><H size={34} color={T.velvet}>{S.paused}</H><P center>{S.pausedText}</P>{paused ? <Plaque label={S.unpause} icon="play" onPress={() => setPaused(false)} testID="unpause" /> : null}</Programme></View>
        ) : (
          <Animated.View key={word} entering={SlideInUp.duration(260)}>
            <Hanging width={w} height={cardH} rope={height * 0.05}><Txt testID="word" style={{ fontFamily: T.text, color: T.ink, textAlign: 'center', fontSize: fitFont(word, { width: w - 50, max: 46, min: 24, ratio: 0.62, lines: 3 }), lineHeight: fitFont(word, { width: w - 50, max: 46, min: 24, ratio: 0.62, lines: 3 }) * 1.2 }}>{word}</Txt></Hanging>
          </Animated.View>
        )}
        <View style={{ alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', width: w }}>
            <View style={{ flex: 1, alignItems: 'center' }}><View style={[styles.clock, hot && { backgroundColor: T.velvet }]}><Txt accessibilityRole="timer" maxFontSizeMultiplier={1} style={{ fontFamily: T.title, fontSize: 38, lineHeight: 46, color: hot ? T.cream : T.ink }}>{left}</Txt></View></View>
            <Animated.View style={hop}><Pierrot size={Math.min(130, height * 0.15)} pose={mode === 'mime' ? 'chut' : mode === 'mot' ? 'mur' : 'bravo'} /></Animated.View>
            <View style={{ flex: 1, alignItems: 'center' }}><View style={[styles.clock, { backgroundColor: T.gold }]}><Icon name="check" size={16} color={T.ink} weight={4} /><Txt style={{ fontFamily: T.title, fontSize: 28, lineHeight: 34, color: T.ink }}>{foundCount(state)}</Txt></View></View>
          </View>
          <Footlights width={Math.min(width, 520) - 20} lit={Math.ceil((left / state.options.seconds) * 9)} hot={hot} />
        </View>
      </View>
      <View style={[styles.stageFront, { paddingBottom: insets.bottom + 14 }]}>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Ticket label={S.pass} icon="forward" onPress={() => answer('passe')} width={tickets * 0.42} height={84} color={T.cream} fg={T.ink} disabled={hidden || state.pile.length < 2} testID="pass" />
          <Ticket label={S.found} icon="check" onPress={() => answer('trouve')} width={tickets * 0.58 - 12} height={84} color="#2F6B4F" fg="#fff" disabled={hidden} testID="found" />
        </View>
      </View>
    </View>
  );
}

export function RecapScreen({ state, dispatch, onQuit, onRules }: PlayProps) {
  const n = foundCount(state);
  const p = playerOf(state, star(state));
  return (
    <Page title={state.remaining > 0 ? S.pileEmpty : S.timeUp} sub={`${p.name} · ${S.team(TEAMS[teamIndex(state)]!.name)}`} onQuit={onQuit} onRules={onRules} foot={<Plaque label={S.next} icon="forward" onPress={() => dispatch({ t: 'suite' })} testID="next" />}>
      <Animated.View entering={ZoomIn.duration(320)} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        <Pierrot size={112} pose={n > 0 ? 'salut' : 'chut'} />
        <H testID="gain" size={86} color="#FFE2A6" style={styles.lit}>{`+${n}`}</H>
      </Animated.View>
      <Programme style={{ gap: 6 }}>
        <P center style={{ fontSize: 15, lineHeight: 19 }}>{state.cards.length ? S.recapHelp : S.none}</P>
        {state.cards.map((c, i) => (
          <Tap key={i} onPress={() => dispatch({ t: 'corrige', i })} role="checkbox" checked={c.found} label={`${c.word}, ${c.found ? S.foundWord : S.missed}`} hapticKind="select" style={[styles.line, c.found && { backgroundColor: '#DDEBDD', borderColor: '#2F6B4F' }]} testID="card">
            <Icon name={c.found ? 'check' : 'replay'} size={21} color={c.found ? '#2F6B4F' : T.goldDark} weight={3.4} /><Txt style={{ flex: 1, fontFamily: T.text, fontSize: 17, lineHeight: 21, color: T.ink }}>{c.word}</Txt>
          </Tap>
        ))}
      </Programme>
    </Page>
  );
}

/** Tableau des points, acte par acte. */
function Board({ state }: { state: State }) {
  const sum = totals(state);
  const best = leaders(sum);
  const cols = state.scores.map((_, i) => (i < 3 ? ['I', 'II', 'III'][i]! : 'R'));
  return (
    <Programme style={{ gap: 4 }}>
      <View style={styles.row}><View style={{ flex: 1 }} />{cols.map((c, i) => <Txt key={i} style={[styles.cell, { color: T.velvet }]}>{c}</Txt>)}<Txt style={[styles.cell, { width: 58, color: T.velvet, fontSize: 17 }]}>{S.total}</Txt></View>
      {state.teams.map((_, k) => (
        <View key={k} style={[styles.row, styles.rule]}>
          <View style={{ width: 13, height: 26, borderRadius: 3, backgroundColor: TEAMS[k]!.color }} />
          <Txt numberOfLines={1} style={{ flex: 1, fontFamily: T.title, fontSize: 19, color: T.ink }}>{TEAMS[k]!.name}</Txt>
          {state.scores.map((act, i) => <Txt key={i} style={styles.cell}>{act[k]}</Txt>)}
          <Txt style={[styles.cell, { width: 58, fontSize: 28 }, best.includes(k) && { color: T.velvet }]}>{sum[k]}</Txt>
        </View>
      ))}
    </Programme>
  );
}

export function IntermissionScreen({ state, dispatch, onQuit, onRules }: PlayProps) {
  return (
    <Page closed title={S.intermission} onQuit={onQuit} onRules={onRules} center foot={<Plaque label={S.nextAct(state.act + 1)} icon="forward" onPress={() => dispatch({ t: 'acte' })} testID="next-act" />}>
      <Animated.View entering={ZoomIn.duration(360)} style={{ alignItems: 'center' }}><Pierrot size={150} pose="salut" /></Animated.View>
      <Board state={state} />
    </Page>
  );
}

export function EndScreen({ state, dispatch, onReplay, onSetup, onQuit, onRules }: PlayProps & { onReplay: () => void; onSetup: () => void }) {
  const { width } = useScreen();
  const best = leaders(totals(state));
  const tie = best.length > 1;
  const people = tie ? [] : state.teams[best[0]!]!.map((id) => playerOf(state, id));
  const t = useLoop(1100);
  const bow = useAnimatedStyle(() => ({ transform: [{ translateY: interpolate(t.value, [0, 1], [0, 9]) }] }));
  const title = tie ? S.tie : S.winner(TEAMS[best[0]!]!.name);
  const size = Math.min(84, (Math.min(width, 560) - 60) / Math.max(4, Math.min(4, people.length)) - 6);
  return (
    <Page
      title={S.name} onQuit={onQuit} onRules={onRules}
      foot={<>{tie ? <Plaque label={S.encore} icon="play" onPress={() => dispatch({ t: 'rappel' })} testID="extra" /> : null}<Plaque quiet={tie} label={S.replay} icon="replay" onPress={onReplay} testID="replay" /><Plaque quiet label={S.change} onPress={onSetup} testID="change" /></>}
    >
      <Animated.View entering={ZoomIn.duration(480)} style={{ alignItems: 'center', gap: 6 }}>
        <Pierrot size={130} pose="bravo" />
        <H testID="winner" size={fitFont(title, { width: width - 60, max: 38, min: 24, ratio: 0.62, lines: 2 })} color="#FFE2A6" style={styles.lit}>{title}</H>
        {people.length ? <Animated.View style={[{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }, bow]}>{people.map((p) => <View key={p.id} style={{ alignItems: 'center', width: size + 6 }}><Medal player={p} size={size} /><Txt numberOfLines={1} style={{ fontFamily: T.text, fontSize: 15, color: T.cream }}>{p.name}</Txt></View>)}</Animated.View> : null}
      </Animated.View>
      <Board state={state} />
    </Page>
  );
}

/** Petit rideau décoratif pour les fenêtres. */
export function Pelmet({ width }: { width: number }) {
  return <Drape width={width} height={34} folds={8} fringe={8} />;
}

const styles = StyleSheet.create({
  tagline: { alignSelf: 'center', backgroundColor: 'rgba(28,14,20,0.62)', borderRadius: 4, paddingHorizontal: 14, paddingVertical: 6 },
  corner: { position: 'absolute', left: 12, width: 48, height: 48, borderRadius: 24, backgroundColor: T.cream, borderWidth: 3, borderColor: T.gold, alignItems: 'center', justifyContent: 'center', zIndex: 3 },
  plus: { width: 48, height: 48, borderRadius: 24, borderWidth: 2.5, borderStyle: 'dashed', borderColor: T.gold, backgroundColor: 'rgba(43,17,22,0.7)', alignItems: 'center', justifyContent: 'center' },
  box: { borderTopLeftRadius: 60, borderTopRightRadius: 60, borderWidth: 5, borderColor: T.gold, backgroundColor: '#3B0A14', overflow: 'hidden' },
  boxIn: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, paddingTop: 12, paddingHorizontal: 26, paddingBottom: 6, minHeight: 88 },
  seat: { alignItems: 'center', width: 58, minHeight: 70 },
  rail: { alignItems: 'center', paddingVertical: 4, borderTopWidth: 4, borderColor: T.gold },
  shuffle: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 12, backgroundColor: T.gold, borderRadius: 5, borderWidth: 2, borderColor: T.goldDark },
  lit: { textShadowColor: 'rgba(0,0,0,0.75)', textShadowRadius: 8, textShadowOffset: { width: 0, height: 2 } },
  pill: { minWidth: 72, flexShrink: 1, alignItems: 'center', borderRadius: 6, borderWidth: 3, paddingHorizontal: 7, paddingVertical: 3 },
  clock: { minWidth: 74, minHeight: 60, borderRadius: 30, backgroundColor: T.cream, borderWidth: 4, borderColor: T.goldDark, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 5, marginBottom: 14, paddingHorizontal: 8 },
  stageFront: { alignItems: 'center', paddingTop: 12, backgroundColor: '#3A1F0C', borderTopWidth: 5, borderColor: T.gold },
  line: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1.6, borderColor: '#D9C08A', borderRadius: 4, backgroundColor: '#FFFBF0' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 38 },
  rule: { borderTopWidth: 1.4, borderColor: '#D9C08A' },
  cell: { width: 32, textAlign: 'center', fontFamily: T.title, fontSize: 20, color: T.ink },
});
