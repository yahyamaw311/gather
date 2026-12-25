import { useContext, useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeOut, SlideInLeft, SlideInRight, useAnimatedStyle, ZoomIn } from 'react-native-reanimated';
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
import { usePulse } from '@/core/ui/motion';
import { Tap } from '@/core/ui/Tap';
import { fitFont, Txt } from '@/core/ui/Txt';
import { Burst, Buzzer, Fuse, Halftone } from './art';
import { cardOf } from './content/cards';
import { count, currentWord, judge, judgeTeam, roundOf, speaker, teamIndex, totalRounds, type Action, type Options, type Result, type State } from './logic/engine';
import type { sounds as bank } from './sounds';
import { S } from './strings';
import { T, TEAMS } from './theme';
import { Bubble, Chips, Face, P, Page, Panel, Pow, Shout } from './ui';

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
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const w = Math.min(width * 1.04, 560);
  const [hits, setHits] = useState(0);
  const press = usePulse(hits, 70, 240);
  return (
    <View style={{ flex: 1, backgroundColor: T.cyan }}>
      <ArtSlot slot="hero.interdits" style={StyleSheet.absoluteFill}><Halftone width={width} height={height} color="#0094D6" back={T.cyan} gap={22} /></ArtSlot>
      <Tap onPress={onQuit} label={S.hub} style={[styles.corner, { top: insets.top + 6 }]} testID="quit"><Icon name="back" size={26} color={T.ink} weight={3.6} /></Tap>
      <View style={{ flex: 1, alignItems: 'center', paddingTop: insets.top + 40, paddingBottom: insets.bottom + 18 }}>
        <Animated.View entering={ZoomIn.springify().damping(11)} style={{ width: w, height: Math.min(w * 0.72, height * 0.36), alignItems: 'center', justifyContent: 'center' }}>
          <View style={StyleSheet.absoluteFill}><Burst width={w} height={Math.min(w * 0.72, height * 0.36)} /></View>
          <Txt accessibilityRole="header" maxFontSizeMultiplier={1} style={[styles.logo, { fontSize: Math.min(w * 0.3, height * 0.15) }]}>{S.name}</Txt>
        </Animated.View>
        {/* Le héros se laisse écraser, juste pour le plaisir. */}
        <Tap onPress={() => setHits(hits + 1)} label={S.buzz} sound="buzzer" hapticKind="heavy" style={{ marginTop: 4 }}><Buzzer size={Math.min(width * 0.58, height * 0.27)} press={press} /></Tap>
        <Bubble side="bas" style={{ position: 'relative', marginTop: 16, maxWidth: 330 }}><P center style={{ fontSize: 18, lineHeight: 22 }}>{S.tagline}</P></Bubble>
        <View style={{ flex: 1 }} />
        <View style={{ alignSelf: 'stretch', paddingHorizontal: 18, gap: 11, maxWidth: 480, width: '100%', marginHorizontal: 'auto' }}>
          {canResume ? <Pow label={S.resume} icon="play" onPress={onResume} testID="resume" /> : null}
          <Pow label={S.play} color={canResume ? '#fff' : T.yellow} onPress={onPlay} testID="play" />
          <Pow small label={S.rules} color="#fff" icon="help" onPress={onRules} testID="rules" />
        </View>
      </View>
    </View>
  );
}

export function SetupScreen({ setup, onStart, onBack, onManage }: { setup: Setup<SetupOptions>; onStart: (teams: string[][]) => void; onBack: () => void; onManage: () => void }) {
  const team = useTeamSetup(setup);
  const { options: o, setOption } = setup;
  const { width } = useWindowDimensions();
  const cell = (Math.min(width, 580) - 32 - 14) / 2;
  const enough = setup.valid;
  return (
    <Page title={S.setupTitle} sub={enough ? S.setupCount(setup.count) : S.needMore(setup.missing)} onQuit={onBack} foot={<Pow label={S.start} icon="play" onPress={() => onStart(team.teams)} disabled={!team.ready} testID="start" />}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        {setup.group.map((p) => <Tap key={p.id} onPress={() => setup.toggle(p.id)} role="checkbox" checked={setup.isIn(p.id)} label={p.name} hapticKind="select" style={{ opacity: setup.isIn(p.id) ? 1 : 0.35 }}><Face player={p} size={50} /></Tap>)}
        <Tap onPress={onManage} label={S.manage} style={styles.plus} testID="manage"><Icon name="plus" size={26} color={T.ink} weight={3.6} /></Tap>
      </View>
      {enough ? (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
            {team.teams.map((ids, i) => {
              const t = TEAMS[i]!;
              return (
                <Panel key={t.name} color={t.color} tilt={i % 2 ? 0.8 : -0.8} style={{ width: cell, padding: 9, gap: 5 }}>
                  <Shout size={29} color={t.text}>{t.name}</Shout>
                  {ids.map((id) => {
                    const p = setup.group.find((x) => x.id === id)!;
                    return <Tap key={id} onPress={() => team.move(id)} label={S.move(p.name)} hapticKind="select" sound="swish" style={styles.member} testID={`move-${p.name}`}><Face player={p} size={36} /><Txt numberOfLines={1} style={{ flex: 1, fontFamily: T.text, color: T.ink, fontSize: fitFont(p.name, { width: cell - 80, max: 18, min: 12, ratio: 0.55 }) }}>{p.name}</Txt></Tap>;
                  })}
                </Panel>
              );
            })}
          </View>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <P style={{ flex: 1, fontSize: 16, lineHeight: 20 }}>{team.ready ? S.moveHelp : S.tooSmall}</P>
            <Pow small label={S.shuffle} icon="shuffle" color="#fff" sound="swish" onPress={team.shuffle} testID="shuffle" />
          </View>
        </>
      ) : null}
      <Panel style={{ gap: 8 }}>
        {enough && team.max > 2 ? <Chips label={S.teamCount} value={team.teams.length} onChange={team.setCount} options={[2, 3, 4].filter((v) => v <= team.max).map((v) => ({ value: v, label: String(v) }))} /> : null}
        <Chips label={S.rounds} value={o.rounds} onChange={(v) => setOption('rounds', v)} options={[2, 3, 5].map((v) => ({ value: v, label: String(v) }))} />
        <Chips label={S.passes} value={o.passes} onChange={(v) => setOption('passes', v)} options={[1, 3, 5].map((v) => ({ value: v, label: String(v) }))} />
        <Chips label={S.seconds} value={o.seconds} onChange={(v) => setOption('seconds', v)} options={[45, 60, 90].map((v) => ({ value: v, label: S.sec(v) }))} />
      </Panel>
    </Page>
  );
}

/** Bande des scores : une étiquette par équipe. */
function Scores({ state }: { state: State }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {state.teams.map((_, i) => {
        const t = TEAMS[i]!;
        return <View key={t.name} style={[styles.score, { backgroundColor: t.color }]}><Txt numberOfLines={1} style={{ fontFamily: T.title, fontSize: 18, color: t.text, paddingHorizontal: 4 }}>{t.name}</Txt><Txt style={{ fontFamily: T.title, fontSize: 32, lineHeight: 36, color: t.text }}>{state.scores[i]}</Txt></View>;
      })}
    </View>
  );
}

export function ReadyScreen({ state, onGo, onQuit, onRules }: PlayProps & { onGo: () => void }) {
  const { height } = useWindowDimensions();
  const team = TEAMS[teamIndex(state)]!;
  const foe = TEAMS[judgeTeam(state)]!;
  const a = playerOf(state, speaker(state));
  const b = playerOf(state, judge(state));
  const size = height < 700 ? 66 : Math.min(116, height * 0.14);
  return (
    <Page title={S.team(team.name)} sub={S.round(roundOf(state), totalRounds(state))} onQuit={onQuit} onRules={onRules} center foot={<Pow label={S.go} icon="play" onPress={onGo} testID="go" />}>
      <Scores state={state} />
      <Animated.View entering={SlideInLeft.duration(300)}>
        <Panel color={team.color} tilt={-1} style={styles.duo}>
          <View style={{ alignItems: 'center', gap: 2 }}><Face player={a} size={size} /><Shout size={24} color={team.text}>{a.name}</Shout></View>
          <Bubble style={{ flex: 1, marginLeft: 20 }}><Shout size={27} style={{ textAlign: 'left' }}>{S.speak}</Shout></Bubble>
        </Panel>
      </Animated.View>
      <Animated.View entering={SlideInRight.delay(140).duration(300)}>
        <Panel color={foe.color} tilt={1} style={styles.duo}>
          <Bubble side="droite" style={{ flex: 1, marginRight: 20 }}><Shout size={23} style={{ textAlign: 'left' }}>{S.judge}</Shout></Bubble>
          <View style={{ alignItems: 'center', gap: 2 }}><Face player={b} size={size * 0.82} /><Shout size={22} color={foe.text}>{b.name}</Shout></View>
        </Panel>
      </Animated.View>
      <Panel><P center>{S.readyText(a.name, b.name)}</P></Panel>
    </Page>
  );
}

const SHOUT: Record<Result, { text: string; color: string; second: string }> = {
  trouve: { text: 'POW !', color: '#7BE39B', second: T.green },
  buzz: { text: 'BZZT !', color: T.yellow, second: T.red },
  passe: { text: 'ZOUP !', color: '#fff', second: T.cyan },
};

export function LiveScreen({ state, dispatch, sounds, onQuit, onRules, resumed }: PlayProps) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const covered = useContext(CoveredContext);
  const active = useAppActive();
  const [paused, setPaused] = useState(resumed);
  if (!paused && !active) setPaused(true);
  const [fx, setFx] = useState<{ n: number; result: Result } | null>(null);
  const [hits, setHits] = useState(0);
  const press = usePulse(hits, 60, 220);
  const last = useRef(0);
  const left = state.remaining;
  useTicker(!paused, () => {
    dispatch({ t: 'tick' });
    if (left <= 11 && left > 1) { sounds.play('tick', 0.9); haptic('light'); }
  });
  useEffect(() => {
    if (!fx) return;
    const timer = setTimeout(() => setFx(null), fx.result === 'buzz' ? 620 : 360);
    return () => clearTimeout(timer);
  }, [fx]);
  const shake = useAnimatedStyle(() => ({ transform: [{ translateX: Math.sin(press.value * 18) * 9 * press.value }, { rotate: `${Math.sin(press.value * 14) * 1.6 * press.value}deg` }] }));

  const answer = (result: Result) => {
    const now = Date.now();
    if (now - last.current < 300) return;
    last.current = now;
    if (result === 'buzz') setHits((n) => n + 1);
    setFx((f) => ({ n: (f?.n ?? 0) + 1, result }));
    sounds.play(result === 'trouve' ? 'good' : result === 'buzz' ? 'buzzer' : 'swish', 0.95);
    haptic(result === 'trouve' ? 'success' : result === 'buzz' ? 'error' : 'light');
    dispatch({ t: 'carte', result });
  };

  const word = currentWord(state);
  const team = TEAMS[teamIndex(state)]!;
  const hot = left <= 10;
  const w = Math.min(width, 580) - 32;
  // Pendant une pause ou sous les règles, la carte quitte l'écran : pas de réflexion gratuite.
  const hidden = paused || covered || !word;
  const small = height < 720;
  const buzzer = Math.min(w * 0.42, height * 0.2);
  return (
    <View style={{ flex: 1, backgroundColor: team.color }}>
      <Halftone width={width} height={height} color={hot ? T.red : 'rgba(17,17,17,0.16)'} back={team.color} />
      <View style={[styles.liveTop, { paddingTop: insets.top + 6 }]}>
        <Tap onPress={onQuit} label={S.quitYes} style={styles.mini} testID="quit"><Icon name="back" size={24} color={T.ink} weight={3.6} /></Tap>
        <View style={styles.fuse}><Fuse width={Math.min(width, 580) - 24 - 100 - 16 - 66} part={left / state.options.seconds} /><Txt accessibilityRole="timer" maxFontSizeMultiplier={1} style={{ fontFamily: T.title, fontSize: 32, width: 48, textAlign: 'center', color: hot ? T.red : T.ink }}>{left}</Txt></View>
        <Tap onPress={onRules} label={S.rules} style={styles.mini} testID="rules"><Icon name="help" size={24} color={T.ink} weight={3.6} /></Tap>
      </View>
      <View style={{ flex: 1, width: w, alignSelf: 'center', justifyContent: 'center' }}>
        {hidden ? (
          <Panel tilt={-1} style={{ alignItems: 'center', paddingVertical: 26 }}><Shout size={54} color={T.red}>{S.paused}</Shout><P center>{S.pausedText}</P>{paused ? <Pow label={S.unpause} icon="play" onPress={() => setPaused(false)} style={{ alignSelf: 'stretch', marginTop: 8 }} testID="unpause" /> : null}</Panel>
        ) : (
          <Animated.View style={shake}>
            <Animated.View key={state.index} entering={SlideInRight.duration(170)}>
              <Panel style={{ padding: 0, gap: 0 }}>
                <View style={styles.word}><Shout testID="word" size={fitFont(word, { width: w - 34, max: small ? 50 : 62, min: 26, ratio: 0.5, lines: word.length > 14 ? 2 : 1 })}>{word}</Shout></View>
                <View style={{ paddingVertical: small ? 5 : 11 }} accessibilityLabel={S.taboo}>
                  {cardOf(word).taboo.map((x) => (
                    <View key={x} style={[styles.taboo, { minHeight: small ? 34 : 42 }]}><Icon name="close" size={25} color={T.red} weight={5} /><Txt numberOfLines={1} style={{ fontFamily: T.text, color: T.ink, fontSize: fitFont(x, { width: w - 110, max: small ? 25 : 29, min: 17, ratio: 0.55 }) }}>{x}</Txt></View>
                  ))}
                </View>
              </Panel>
            </Animated.View>
          </Animated.View>
        )}
      </View>
      <View style={[styles.controls, { paddingBottom: insets.bottom + 14, width: w + 8 }]}>
        <Tap onPress={() => answer('passe')} disabled={hidden || state.passesLeft <= 0} label={`${S.pass}, ${state.passesLeft}`} sound={null} hapticKind={null} sink={4} style={[styles.side, (hidden || state.passesLeft <= 0) && { opacity: 0.4 }]} testID="pass"><Txt style={styles.sideText}>{S.pass}</Txt><View style={{ flexDirection: 'row', gap: 4 }}>{Array.from({ length: state.options.passes }, (_, i) => <View key={i} style={[styles.dot, i < state.passesLeft && { backgroundColor: T.ink }]} />)}</View></Tap>
        <Tap onPress={() => answer('buzz')} disabled={hidden} label={S.buzz} sound={null} hapticKind={null} style={{ opacity: hidden ? 0.4 : 1 }} testID="buzz"><Buzzer size={buzzer} press={press} mood={hot ? 'crie' : 'fier'} /></Tap>
        <Tap onPress={() => answer('trouve')} disabled={hidden} label={S.found} sound={null} hapticKind={null} sink={4} style={[styles.side, { backgroundColor: '#7BE39B' }, hidden && { opacity: 0.4 }]} testID="found"><Txt style={styles.sideText}>{S.found}</Txt><Icon name="check" size={24} color={T.ink} weight={4.4} /></Tap>
      </View>
      {fx ? (
        <Animated.View key={fx.n} entering={ZoomIn.duration(110)} exiting={FadeOut.duration(110)} style={styles.fx}>
          <View style={{ width: w * (fx.result === 'buzz' ? 1.1 : 0.72), height: w * (fx.result === 'buzz' ? 0.82 : 0.5), alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-7deg' }] }}>
            <View style={StyleSheet.absoluteFill}><Burst width={w * (fx.result === 'buzz' ? 1.1 : 0.72)} height={w * (fx.result === 'buzz' ? 0.82 : 0.5)} fill={SHOUT[fx.result].color} second={SHOUT[fx.result].second} /></View>
            <Shout size={w * (fx.result === 'buzz' ? 0.27 : 0.16)}>{SHOUT[fx.result].text}</Shout>
          </View>
        </Animated.View>
      ) : null}
    </View>
  );
}

const TINT: Record<Result, string> = { trouve: '#7BE39B', buzz: '#FF9A9E', passe: '#E6E3D6' };
export function RecapScreen({ state, dispatch, onQuit, onRules }: PlayProps) {
  const me = teamIndex(state);
  const foe = judgeTeam(state);
  const last = state.turn + 1 >= totalRounds(state) * state.teams.length;
  return (
    <Page title={S.timeUp} sub={S.team(TEAMS[me]!.name)} onQuit={onQuit} onRules={onRules} foot={<Pow label={last ? S.showEnd : S.next(TEAMS[foe]!.name)} icon="forward" onPress={() => dispatch({ t: 'suite' })} testID="next" />}>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {[[me, count(state, 'trouve')] as const, [foe, count(state, 'buzz')] as const].map(([i, n], k) => (
          <Animated.View key={k} entering={ZoomIn.delay(k * 120).duration(260)} style={{ flex: k ? 0.8 : 1.2 }}><Panel color={TEAMS[i]!.color} tilt={k ? 1.4 : -1.4} style={{ alignItems: 'center', gap: 0, paddingVertical: 8 }}><Shout size={22} color={TEAMS[i]!.text}>{TEAMS[i]!.name}</Shout><Shout testID={k ? 'gain-foe' : 'gain'} size={k ? 44 : 60} color={TEAMS[i]!.text}>{`+${n}`}</Shout></Panel></Animated.View>
        ))}
      </View>
      <P center style={{ fontSize: 16, lineHeight: 20 }}>{S.recapHelp}</P>
      <View style={{ gap: 9 }}>
        {state.cards.map((c, i) => (
          <Tap key={i} onPress={() => dispatch({ t: 'corrige', i })} label={`${c.word}, ${c.result ? S.results[c.result] : S.unanswered}`} hapticKind="select" style={[styles.line, { backgroundColor: c.result ? TINT[c.result] : '#fff' }]} testID="card">
            <Txt numberOfLines={1} style={{ flex: 1, fontFamily: T.title, fontSize: 23, color: T.ink, letterSpacing: 0.6 }}>{c.word}</Txt><Txt style={{ fontFamily: T.text, fontSize: 17, color: T.ink }}>{c.result ? S.results[c.result] : S.unanswered}</Txt>
          </Tap>
        ))}
      </View>
    </Page>
  );
}

export function EndScreen({ state, dispatch, onReplay, onSetup, onQuit, onRules }: PlayProps & { onReplay: () => void; onSetup: () => void }) {
  const { width, height } = useWindowDimensions();
  const best = leaders(state.scores);
  const tie = best.length > 1;
  const win = TEAMS[best[0]!]!;
  const w = Math.min(width * 0.98, 520);
  const h = Math.min(w * 0.62, height * 0.3);
  const top = Math.max(1, ...state.scores);
  return (
    <Page
      title={tie ? S.tie : S.team(win.name)} onQuit={onQuit} onRules={onRules} back={win.color} dot="rgba(17,17,17,0.14)"
      foot={<>{tie ? <Pow label={S.extra} icon="play" onPress={() => dispatch({ t: 'prolonge' })} testID="extra" /> : null}<Pow label={S.replay} color={tie ? '#fff' : T.yellow} icon="replay" onPress={onReplay} testID="replay" /><Pow small color="#fff" label={S.change} onPress={onSetup} testID="change" /></>}
    >
      <Animated.View entering={ZoomIn.springify().damping(10)} style={{ width: w, height: h, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' }}>
        <View style={StyleSheet.absoluteFill}><Burst width={w} height={h} /></View>
        <Shout testID="winner" size={fitFont('L’ÉQUIPE_VLAN', { width: w * 0.52, max: 42, min: 20, ratio: 0.5 })} style={{ width: w * 0.56 }}>{tie ? S.tie : S.winner(win.name)}</Shout>
      </Animated.View>
      {tie ? <P center>{S.tieText}</P> : <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 9 }}>{state.teams[best[0]!]!.map((id) => <View key={id} style={{ alignItems: 'center' }}><Face player={playerOf(state, id)} size={62} /></View>)}</View>}
      <Panel>
        {state.scores.map((n, i) => ({ n, i })).sort((x, y) => y.n - x.n).map(({ n, i }) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
            <Txt style={{ width: 62, fontFamily: T.title, fontSize: 22, color: T.ink, paddingRight: 4 }}>{TEAMS[i]!.name}</Txt>
            <View style={{ flex: 1 }}><View style={{ width: `${Math.max(6, (n / top) * 100)}%`, height: 30, backgroundColor: TEAMS[i]!.color, borderWidth: 3.5, borderColor: T.ink }} /></View>
            <Txt style={{ width: 44, fontFamily: T.title, fontSize: 28, color: T.ink, textAlign: 'right' }}>{n}</Txt>
          </View>
        ))}
      </Panel>
    </Page>
  );
}

const styles = StyleSheet.create({
  corner: { position: 'absolute', left: 12, width: 50, height: 50, backgroundColor: '#fff', borderWidth: 4, borderColor: T.ink, alignItems: 'center', justifyContent: 'center', zIndex: 3 },
  logo: { fontFamily: T.title, color: T.red, letterSpacing: 2, transform: [{ rotate: '-6deg' }], textShadowColor: T.ink, textShadowOffset: { width: 5, height: 5 }, textShadowRadius: 1 },
  plus: { width: 50, height: 50, borderWidth: 4, borderStyle: 'dashed', borderColor: T.ink, backgroundColor: 'rgba(255,255,255,0.6)', alignItems: 'center', justifyContent: 'center' },
  member: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: '#fff', borderWidth: 3, borderColor: T.ink, paddingHorizontal: 5 },
  score: { flex: 1, alignItems: 'center', borderWidth: 4, borderColor: T.ink, paddingTop: 3 },
  duo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  liveTop: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, width: '100%', maxWidth: 580, alignSelf: 'center' },
  mini: { width: 50, height: 50, backgroundColor: '#fff', borderWidth: 4, borderColor: T.ink, alignItems: 'center', justifyContent: 'center' },
  fuse: { flex: 1, height: 50, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 4, borderColor: T.ink, paddingLeft: 5, overflow: 'hidden' },
  word: { backgroundColor: T.yellow, borderBottomWidth: 4, borderColor: T.ink, minHeight: 84, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  taboo: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingHorizontal: 22 },
  controls: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', alignSelf: 'center', paddingTop: 8, gap: 8 },
  side: { flex: 1, minHeight: 74, backgroundColor: '#fff', borderWidth: 4, borderColor: T.ink, alignItems: 'center', justifyContent: 'center', gap: 4, boxShadow: '3px 4px 0px #111111' },
  sideText: { fontFamily: T.title, fontSize: 23, color: T.ink, paddingHorizontal: 4 },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2.5, borderColor: T.ink },
  fx: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 3 },
  line: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 4, borderColor: T.ink, paddingHorizontal: 12 },
});
