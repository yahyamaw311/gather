import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';

import type { GameSounds } from '@/core/audio/useGameSounds';
import { haptic } from '@/core/haptics';
import type { Player } from '@/core/players/types';
import type { Setup } from '@/core/session/setup';
import { useTicker } from '@/core/session/useTicker';
import { clock } from '@/core/time';
import { ArtSlot } from '@/core/ui/ArtSlot';
import { HoldSecret } from '@/core/ui/HoldSecret';
import { Icon } from '@/core/ui/icons';
import { useLoop } from '@/core/ui/motion';
import { Tap } from '@/core/ui/Tap';
import { fitFont, Txt } from '@/core/ui/Txt';
import { tally } from '@/core/vote';
import { listNames } from '@/i18n';
import { useScreen } from '@/core/ui/useScreen';
import { Case, Desk, Recorder } from './art';
import { alive, blankAllowed, candidates, currentPlayer, fitOptions, maxIntruders, ranking, speakers, wordOf, type Action, type Options, type Role, type State } from './logic/engine';
import type { sounds as bank } from './sounds';
import { S } from './strings';
import { T } from './theme';
import { Boxes, Folder, Head, Label, Photo, Stamp, Typed, Typewriter } from './ui';

export interface PlayProps {
  state: State;
  dispatch: (a: Action) => void;
  sounds: GameSounds<typeof bank>;
  onQuit: () => void;
  onRules: () => void;
  resumed: boolean;
}
const playerOf = (s: State, id: string): Player => s.players.find((p) => p.id === id)!;
const nameOf = (s: State, id: string) => playerOf(s, id).name;
const TILT = [-3, 2, -1.5, 3, -2.5, 1.5];
const COLOR: Record<Role, string> = { agent: '#2F6B45', taupe: T.stamp, blanc: '#4A4A52' };

export function TitleScreen({ canResume, onPlay, onResume, onRules, onQuit }: { canResume: boolean; onPlay: () => void; onResume: () => void; onRules: () => void; onQuit: () => void }) {
  const { width, height } = useScreen();
  const insets = useSafeAreaInsets();
  const w = Math.min(width - 28, 460);
  const breathe = useLoop(3800);
  const nudge = useAnimatedStyle(() => ({ transform: [{ rotate: `${-3 + breathe.value * 2}deg` }] }));
  return (
    <View style={styles.fill}>
      <ArtSlot slot="hero.undercover" style={StyleSheet.absoluteFill}><Desk width={width} height={height} /></ArtSlot>
      <Tap onPress={onQuit} label={S.hub} style={[styles.corner, { top: insets.top + 6 }]} testID="quit"><Icon name="back" size={26} color={T.paper} /></Tap>
      <View style={[styles.title, { paddingTop: insets.top + 66, paddingBottom: insets.bottom + 18 }]}>
        <View style={[styles.cover, { width: w }]}>
          <View style={styles.coverTab}><Txt maxFontSizeMultiplier={1} style={styles.coverTabText}>DF-62</Txt></View>
          <View accessible accessibilityRole="header" accessibilityLabel={S.name}>
            <Txt maxFontSizeMultiplier={1} style={[styles.logo, { fontSize: w * 0.2, lineHeight: w * 0.21 }]}>DOUBLE</Txt>
            <View style={styles.logoRow}><View style={styles.redact} /><Txt maxFontSizeMultiplier={1} style={[styles.logo, { fontSize: w * 0.2, lineHeight: w * 0.21, color: T.stamp }]}>FOND</Txt></View>
          </View>
          <Typewriter text={S.tagline} style={styles.tagline} />
        </View>
        <Animated.View style={[{ marginTop: -14 }, nudge]}><Case width={Math.min(w * 0.8, height * 0.33)} open={false} /></Animated.View>
        <View style={{ flex: 1 }} />
        <View style={{ alignSelf: 'stretch', gap: 9, maxWidth: 460, width: '100%', marginHorizontal: 'auto' }}>
          {canResume ? <Label label={S.resume} icon="play" onPress={onResume} testID="resume" /> : null}
          <Label label={S.play} tone={canResume ? 'noir' : 'rouge'} onPress={onPlay} testID="play" />
          <Label small label={S.rules} tone="papier" icon="help" onPress={onRules} testID="rules" />
        </View>
      </View>
    </View>
  );
}

export function SetupScreen({ setup, onStart, onBack, onManage }: { setup: Setup<Options>; onStart: () => void; onBack: () => void; onManage: () => void }) {
  const n = Math.max(4, Math.min(12, setup.count));
  const o = fitOptions(setup.options, n);
  const { setOption } = setup;
  const maxMoles = maxIntruders(n) - (o.blanc ? 1 : 0);
  return (
    <Folder
      tab={S.setupTitle}
      sub={setup.missing ? S.needMore(setup.missing) : setup.tooMany ? S.tooMany(setup.tooMany) : S.setupCount(setup.count)}
      onQuit={onBack}
      foot={<Label label={S.start} icon="play" onPress={onStart} disabled={!setup.valid} testID="start" />}
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -15, flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: 17, gap: 10, paddingVertical: 6 }}>
        {setup.group.map((p, i) => (
          <Tap key={p.id} onPress={() => setup.toggle(p.id)} role="checkbox" checked={setup.isIn(p.id)} label={p.name} hapticKind="select">
            <Photo player={p} width={78} tilt={TILT[i % 6]} off={!setup.isIn(p.id)} gone={!setup.isIn(p.id)} />
          </Tap>
        ))}
        <Tap onPress={onManage} label={S.manage} style={styles.manage} testID="manage"><Icon name="plus" size={30} color={T.ink} weight={3} /></Tap>
      </ScrollView>
      <Boxes label={S.taupes} help={S.taupesHelp} value={o.taupes} onChange={(v) => setOption('taupes', v)} options={Array.from({ length: Math.max(1, maxMoles) }, (_, i) => ({ value: i + 1, label: String(i + 1) }))} />
      <Boxes label={S.blanc} help={blankAllowed(n) ? S.blancHelp : S.blancNo} value={o.blanc} onChange={(v) => setOption('blanc', v)} options={[{ value: true, label: S.with, disabled: !blankAllowed(n) }, { value: false, label: S.without }]} />
      <Typed style={{ fontSize: 16, color: T.stamp }}>{S.agentsLeft(n - o.taupes - (o.blanc ? 1 : 0))}</Typed>
      <Boxes label={S.vote} value={o.voteMode} onChange={(v) => setOption('voteMode', v)} options={(['secret', 'leve'] as const).map((v) => ({ value: v, label: S.votes[v] }))} />
      <Boxes label={S.debate} value={o.debateSeconds} onChange={(v) => setOption('debateSeconds', v)} options={[60, 120, 180, 300].map((v) => ({ value: v, label: `${v / 60} min` }))} />
    </Folder>
  );
}

export function DealScreen({ state, dispatch, sounds, onQuit, onRules }: PlayProps) {
  const id = currentPlayer(state)!;
  const [seen, setSeen] = useState(false);
  const { width, height } = useScreen();
  const w = Math.min(width - 60, height * 0.42, 380);
  const word = wordOf(state, id);
  return (
    <Folder
      tab={S.pass} sub={`${S.mission(state.mission)} · ${state.turn + 1} / ${state.players.length}`} onQuit={onQuit} onRules={onRules} center
      foot={<Label label={state.turn + 1 < state.players.length ? S.seen : S.allSeen} icon="check" disabled={!seen} onPress={() => dispatch({ t: 'vu' })} testID="next" />}
    >
      <View style={{ alignItems: 'center' }}><Photo player={playerOf(state, id)} width={Math.min(140, height * 0.17)} tilt={-3} /></View>
      <HoldSecret label={S.holdA11y} onReveal={() => { setSeen(true); sounds.play('reveal', 0.8); }} style={{ alignSelf: 'center', alignItems: 'center', gap: 8 }}>
        {(held) => (
          <>
            <View style={{ width: w, height: w * 0.8 }}>
              <Case width={w} open={held} />
              {held ? (
                <Animated.View entering={FadeInUp.duration(180)} style={{ position: 'absolute', left: w * 0.1, right: w * 0.1, top: w * 0.3, height: w * 0.42 }} testID="secret"><View style={styles.slip}>
                  <Txt style={styles.slipSmall}>{word ? S.yourWord : S.noWord}</Txt>
                  {word ? <Txt numberOfLines={word.length > 16 ? 2 : 1} style={[styles.word, { fontSize: fitFont(word, word.length > 16 ? { width: w * 0.7, max: 26, min: 17, ratio: 0.64, lines: 2 } : { width: w * 0.7, max: 42, min: 17, ratio: 0.64 }) }]}>{word.toUpperCase()}</Txt> : <Txt style={styles.slipText}>{S.noWordText}</Txt>}
                </View></Animated.View>
              ) : null}
            </View>
            <Typed center style={{ minHeight: 50 }}>{held ? (word ? S.wordText : S.release) : S.hold}</Typed>
          </>
        )}
      </HoldSecret>
    </Folder>
  );
}

export function CluesScreen({ state, dispatch, onQuit, onRules }: PlayProps) {
  const order = speakers(state);
  const id = currentPlayer(state)!;
  const { height } = useScreen();
  const queue = order.slice(state.turn + 1, state.turn + 5);
  return (
    <Folder
      tab={S.clueTitle} sub={`${S.round(state.round)} · ${state.turn + 1} / ${order.length}`} onQuit={onQuit} onRules={onRules} center
      foot={<Label label={S.clueDone} icon="forward" onPress={() => dispatch({ t: 'indice' })} testID="clue-next" />}
    >
      <Typed center>{S.clueTurn}</Typed>
      <Animated.View key={id} entering={FadeInDown.duration(260)} style={{ alignItems: 'center' }}><Photo player={playerOf(state, id)} width={Math.min(210, height * 0.25)} tilt={2} /></Animated.View>
      <Typewriter key={`t${id}`} text={S.clueHelp} speed={18} style={styles.telegram} />
      {queue.length ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Typed style={{ fontSize: 16, color: T.soft }}>{S.upNext}</Typed>
          {queue.map((q, i) => <Photo key={q} player={playerOf(state, q)} width={52} tilt={TILT[i % 6]} />)}
        </View>
      ) : null}
    </Folder>
  );
}

export function DebateScreen({ state, dispatch, sounds, onQuit, onRules, resumed }: PlayProps) {
  const [paused, setPaused] = useState(resumed);
  const { width, height } = useScreen();
  const left = state.remaining;
  const total = Math.max(state.options.debateSeconds, left);
  useTicker(!paused, () => {
    dispatch({ t: 'tick' });
    if (left <= 11 && left > 1) { sounds.play('bell', 0.55); haptic('medium'); } else if (left % 15 === 1) sounds.play('tick', 0.6);
  });
  const people = alive(state);
  const w = people.length > 8 ? 56 : 68;
  return (
    <Folder
      tab={S.debateTitle} sub={paused ? S.paused : S.debateHelp} onQuit={onQuit} onRules={onRules} center
      foot={
        <>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Label small tone="papier" icon={paused ? 'play' : 'pause'} label={paused ? S.go : S.pause} onPress={() => setPaused(!paused)} style={{ flex: 1 }} testID="pause" />
            <Label small tone="papier" label={S.more} onPress={() => dispatch({ t: 'temps', seconds: 30 })} style={{ flex: 1 }} />
          </View>
          <Label label={S.toVote} icon="forward" onPress={() => dispatch({ t: 'finDebat' })} testID="to-vote" />
        </>
      }
    >
      <View style={{ alignItems: 'center' }}><Recorder width={Math.min(width - 70, height * 0.36, 400)} part={left / total} running={!paused} /></View>
      <View style={[styles.counter, left <= 10 && { backgroundColor: T.stamp }]}><Txt accessibilityRole="timer" style={styles.counterText}>{clock(left)}</Txt></View>
      <View style={styles.photos}>{people.map((id, i) => <Photo key={id} player={playerOf(state, id)} width={w} tilt={TILT[i % 6]} />)}</View>
    </Folder>
  );
}

function Board({ state, ids, selected, onToggle }: { state: State; ids: readonly string[]; selected: readonly string[]; onToggle: (id: string) => void }) {
  const { width } = useScreen();
  const cols = ids.length > 6 ? 4 : 3;
  const w = Math.min(112, (Math.min(width, 580) - 92 - (cols - 1) * 12) / cols);
  return (
    <View style={styles.photos}>
      {ids.map((id, i) => (
        <Tap key={id} onPress={() => onToggle(id)} sound="paper" role="radio" selected={selected.includes(id)} checked={selected.includes(id)} label={nameOf(state, id)} hapticKind="select" testID={`vote-${nameOf(state, id)}`}>
          <Photo player={playerOf(state, id)} width={w} tilt={TILT[i % 6]} ring={selected.includes(id)} />
        </Tap>
      ))}
    </View>
  );
}

export function VoteScreen(props: PlayProps) {
  return props.state.options.voteMode === 'secret' ? <SecretVote key={props.state.turn} {...props} /> : <HandsVote {...props} />;
}
function SecretVote({ state, dispatch, sounds, onQuit, onRules }: PlayProps) {
  const id = currentPlayer(state)!;
  const voter = playerOf(state, id);
  const [ready, setReady] = useState(false);
  const [target, setTarget] = useState<string | null>(null);
  const cast = (to: string | null) => { sounds.play('stamp', 0.8); dispatch({ t: 'vote', target: to }); };
  if (!ready) {
    return (
      <Folder tab={S.passVote} sub={state.runoff ? S.runoff : `${state.turn + 1} / ${alive(state).length}`} onQuit={onQuit} onRules={onRules} center foot={<Label label={S.ready(voter.name)} icon="eye" onPress={() => setReady(true)} testID="ready" />}>
        <View style={{ alignItems: 'center', gap: 18 }}>
          <Photo player={voter} width={200} tilt={-2} />
          <Ballot />
        </View>
      </Folder>
    );
  }
  return (
    <Folder
      tab={S.voteTitle} sub={voter.name} onQuit={onQuit} onRules={onRules} center
      foot={<><Label label={target ? S.voteFor(nameOf(state, target)) : S.votePick} disabled={!target} onPress={() => cast(target)} testID="vote-ok" /><Label small tone="papier" label={S.blank} onPress={() => cast(null)} testID="vote-blank" /></>}
    >
      <Board state={state} ids={candidates(state, id)} selected={target ? [target] : []} onToggle={setTarget} />
    </Folder>
  );
}
function HandsVote({ state, dispatch, sounds, onQuit, onRules }: PlayProps) {
  const [picked, setPicked] = useState<string[]>([]);
  const label = picked.length === 0 ? S.handsNone : picked.length === 1 ? S.voteFor(nameOf(state, picked[0]!)) : S.handsTie(picked.length);
  return (
    <Folder tab={S.voteTitle} sub={state.runoff ? S.runoff : undefined} onQuit={onQuit} onRules={onRules} center foot={<Label label={label} tone={picked.length ? 'rouge' : 'noir'} onPress={() => { sounds.play('stamp', 0.8); dispatch({ t: 'mainLevee', targets: picked }); }} testID="vote-ok" />}>
      <Typed center>{S.handsText}</Typed>
      <Board state={state} ids={candidates(state)} selected={picked} onToggle={(id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))} />
    </Folder>
  );
}
function Ballot() {
  return <Svg width={130} height={84} viewBox="0 0 130 84"><Path d="M6 8H124V78H6Z" fill="#E8D4A4" stroke={T.ink} strokeWidth={3} /><Path d="M6 8L65 50L124 8" fill="none" stroke={T.ink} strokeWidth={3} /><Rect x={52} y={34} width={26} height={26} rx={13} fill={T.stamp} /></Svg>;
}

/** Marques de comptage, par paquets de cinq. */
function Marks({ n }: { n: number }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, flex: 1 }} accessibilityLabel={String(n)}>
      {Array.from({ length: Math.ceil(n / 5) }, (_, g) => {
        const k = Math.min(5, n - g * 5);
        return <Svg key={g} width={38} height={28} viewBox="0 0 38 28"><Path d={Array.from({ length: Math.min(4, k) }, (_, i) => `M${5 + i * 9} 3L${4 + i * 9} 25`).join('') + (k === 5 ? 'M1 22L37 6' : '')} stroke={T.ink} strokeWidth={3.4} strokeLinecap="round" /></Svg>;
      })}
    </View>
  );
}

export function CountScreen({ state, dispatch, onQuit, onRules }: PlayProps) {
  const rows = Object.entries(tally(state.votes).counts).sort((a, b) => b[1] - a[1]);
  const { leaders } = state;
  const again = leaders.length > 1 && !state.runoff;
  return (
    <Folder tab={S.countTitle} sub={state.runoff ? S.runoff : undefined} onQuit={onQuit} onRules={onRules} center foot={<Label label={leaders.length === 1 ? S.openFile : again ? S.secondVote : S.next} icon="forward" onPress={() => dispatch({ t: 'suite' })} testID="continue" />}>
      <Head>{leaders.length === 1 ? S.countOne(nameOf(state, leaders[0]!)) : leaders.length ? S.countTie : S.countNone}</Head>
      <View style={styles.photos}>{leaders.map((id, i) => <Photo key={id} player={playerOf(state, id)} width={leaders.length > 2 ? 84 : 120} tilt={TILT[i % 6]} ring />)}</View>
      {leaders.length === 1 ? null : <Typed center>{again ? S.countTieText : S.countNoneText}</Typed>}
      {rows.length ? <View style={{ gap: 8 }}>{rows.map(([id, n]) => <View key={id} style={styles.countRow}><Txt numberOfLines={1} style={styles.countName}>{nameOf(state, id)}</Txt><Marks n={n} /><Txt style={styles.countNum}>{n}</Txt></View>)}</View> : null}
    </Folder>
  );
}

export function VerdictScreen({ state, dispatch, sounds, onQuit, onRules }: PlayProps) {
  const id = state.accused!;
  const role = state.roles[id]!;
  const { height } = useScreen();
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => { setShown(true); sounds.play('stamp'); haptic('heavy'); }, 1500);
    return () => clearTimeout(timer);
    // Mise en scène jouée une seule fois.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Folder tab={S.verdictTitle} sub={nameOf(state, id)} onQuit={onQuit} onRules={onRules} center foot={shown ? <Label label={S.next} icon="forward" onPress={() => dispatch({ t: 'suite' })} testID="continue" /> : <View style={{ height: 58 }} />}>
      <View style={{ alignItems: 'center' }}>
        <Photo player={playerOf(state, id)} width={Math.min(230, height * 0.28)} tilt={-2} />
        <View style={{ marginTop: -8, minHeight: 84, justifyContent: 'center' }}>{shown ? <Stamp text={S.roles[role]} delay={0} size={44} tone={COLOR[role]} /> : null}</View>
      </View>
      <View style={{ minHeight: 56 }} testID="identity">{shown ? <Animated.View entering={FadeIn.delay(300)}><Typed center>{S.verdicts[role]}</Typed></Animated.View> : null}</View>
    </Folder>
  );
}

export function GuessScreen({ state, dispatch, onQuit, onRules }: PlayProps) {
  const [text, setText] = useState('');
  const send = () => text.trim() && dispatch({ t: 'devine', text });
  return (
    <Folder tab={S.guessTitle} onQuit={onQuit} onRules={onRules} center foot={<Label label={S.guessGo} icon="forward" disabled={!text.trim()} onPress={send} testID="guess-ok" />}>
      <View style={{ alignItems: 'center' }}><Photo player={playerOf(state, state.accused!)} width={130} tilt={3} /></View>
      <Typed center>{S.guessText(nameOf(state, state.accused!))}</Typed>
      <TextInput value={text} onChangeText={setText} onSubmitEditing={send} placeholder={S.guessPlaceholder} placeholderTextColor="#8D7F63" autoCorrect={false} autoCapitalize="none" maxLength={40} style={styles.input} accessibilityLabel={S.guessPlaceholder} maxFontSizeMultiplier={1.25} testID="guess" />
      <Keys />
    </Folder>
  );
}
/** Clavier de machine à écrire : le décor de la dernière transmission. */
function Keys() {
  return (
    <Svg width="100%" height={86} viewBox="0 0 320 86">
      <Rect x={2} y={2} width={316} height={82} rx={12} fill="#3B4641" />
      {[0, 1, 2].map((r) => Array.from({ length: 10 - r }, (_, i) => <Rect key={`${r}${i}`} x={16 + r * 14 + i * 29.5} y={10 + r * 25} width={20} height={20} rx={10} fill={T.paper} stroke={T.brass} strokeWidth={2.4} />))}
    </Svg>
  );
}

export function AnswerScreen({ state, dispatch, onQuit, onRules }: PlayProps) {
  const right = state.guess!.right;
  return (
    <Folder tab={S.guessTitle} onQuit={onQuit} onRules={onRules} center foot={<><Label label={S.next} icon="forward" onPress={() => dispatch({ t: 'suite' })} testID="continue" />{right ? null : <Label small tone="papier" label={S.accept} onPress={() => dispatch({ t: 'accepte' })} />}</>}>
      <View style={{ alignItems: 'center' }}><Photo player={playerOf(state, state.accused!)} width={150} tilt={-3} /></View>
      <Stamp key={String(right)} text={right ? S.right : S.wrong} size={34} tone={right ? COLOR.agent : T.stamp} />
      <Typed center>{S.answered(state.guess!.text)}</Typed>
    </Folder>
  );
}

function Words({ state }: { state: State }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      {([['agent', S.agentWord], ['taupe', S.taupeWord]] as const).map(([r, label]) => (
        <View key={r} style={[styles.wordCard, { borderColor: COLOR[r] }]}>
          <Txt style={styles.wordLabel}>{label}</Txt>
          <Txt numberOfLines={2} style={{ fontFamily: T.title, textAlign: 'center', color: COLOR[r], fontSize: fitFont(state.words[r], { width: 122, max: 25, min: 12, ratio: 0.62, lines: 2 }) }}>{state.words[r].toUpperCase()}</Txt>
        </View>
      ))}
    </View>
  );
}

export function ReportScreen({ state, dispatch, onNext, onQuit, onRules }: PlayProps & { onNext: () => void }) {
  const w = state.winner!;
  return (
    <Folder tab={S.reportTitle} sub={S.mission(state.mission)} onQuit={onQuit} onRules={onRules} foot={<><Label label={S.nextMission} icon="forward" onPress={onNext} testID="next-mission" /><Label small tone="papier" label={S.closeCase} onPress={() => dispatch({ t: 'clore' })} testID="close-case" /></>}>
      <Head testID="mission-winner">{S.wins[w]}</Head>
      <Typed center>{S.winTexts[w]}</Typed>
      <Words state={state} />
      <View>
        <View style={[styles.tr, { borderBottomWidth: 3 }]}><Txt style={[styles.th, { flex: 1 }]}>{S.colName}</Txt><Txt style={[styles.th, { width: 96 }]}>{S.colRole}</Txt><Txt style={styles.thNum}>{S.colGain}</Txt><Txt style={styles.thNum}>{S.colTotal}</Txt></View>
        {ranking(state).map((r, i) => (
          <Animated.View key={r.id} entering={FadeInDown.delay(120 + i * 70).duration(220)} style={styles.tr}>
            <Txt numberOfLines={1} style={[styles.td, { flex: 1 }]}>{nameOf(state, r.id)}</Txt>
            <Txt numberOfLines={1} style={[styles.td, { width: 96, fontSize: 14, color: COLOR[state.roles[r.id]!] }]}>{S.roles[state.roles[r.id]!]}</Txt>
            <Txt style={[styles.tdNum, { color: state.gains[r.id] ? COLOR.agent : T.soft }]}>{state.gains[r.id] ? `+${state.gains[r.id]}` : '–'}</Txt>
            <Txt style={[styles.tdNum, { fontFamily: T.bold }]}>{r.score}</Txt>
          </Animated.View>
        ))}
      </View>
    </Folder>
  );
}

export function EndScreen({ state, onReplay, onSetup, onQuit, onRules }: PlayProps & { onReplay: () => void; onSetup: () => void }) {
  const list = ranking(state);
  const best = list.filter((r) => r.rank === 1);
  return (
    <Folder tab={S.finalTitle} sub={S.missions(state.mission)} onQuit={onQuit} onRules={onRules} foot={<><Label label={S.replay} icon="replay" onPress={onReplay} testID="replay" /><Label small tone="papier" label={S.change} onPress={onSetup} testID="change" /></>}>
      <View style={[styles.photos, { gap: 18, paddingTop: 10 }]}>{best.slice(0, 4).map((r, i) => <Photo key={r.id} player={playerOf(state, r.id)} width={best.length > 2 ? 96 : 140} tilt={TILT[i % 6]} />)}</View>
      <View style={{ marginTop: -14, marginBottom: 6 }}><Stamp text={S.finalTitle} size={28} /></View>
      <Head testID="winner" style={{ fontSize: 27, lineHeight: 32 }}>{S.best(listNames(best.map((r) => nameOf(state, r.id))), best.length)}</Head>
      <View>{list.map((r) => <View key={r.id} style={styles.tr}><Txt style={[styles.tdNum, { width: 40, textAlign: 'left', color: T.stamp }]}>{r.rank}.</Txt><Txt numberOfLines={1} style={[styles.td, { flex: 1 }]}>{nameOf(state, r.id)}</Txt><Txt style={[styles.td, { fontFamily: T.bold }]}>{S.points(r.score)}</Txt></View>)}</View>
    </Folder>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, zIndex: 0, backgroundColor: T.desk },
  corner: { position: 'absolute', left: 10, width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', backgroundColor: T.deskDark, borderWidth: 2, borderColor: T.brass, zIndex: 3 },
  title: { flex: 1, alignItems: 'center', paddingHorizontal: 14 },
  cover: { backgroundColor: T.kraft, borderWidth: 3, borderColor: T.kraftDark, borderRadius: 6, padding: 20, paddingBottom: 34, transform: [{ rotate: '-2deg' }], boxShadow: '0px 12px 26px rgba(0,0,0,0.5)' },
  coverTab: { position: 'absolute', top: -30, left: 18, height: 30, paddingHorizontal: 16, justifyContent: 'center', backgroundColor: T.kraft, borderTopLeftRadius: 9, borderTopRightRadius: 9, borderWidth: 3, borderBottomWidth: 0, borderColor: T.kraftDark },
  coverTabText: { fontFamily: T.title, fontSize: 16, color: '#5A4420' },
  logo: { fontFamily: T.title, color: T.ink, letterSpacing: 1 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  redact: { flex: 1, height: 26, backgroundColor: T.ink },
  tagline: { fontFamily: T.type, fontSize: 18, lineHeight: 24, color: T.ink, marginTop: 8 },
  manage: { width: 78, height: 96, borderWidth: 2.5, borderStyle: 'dashed', borderColor: T.soft, alignItems: 'center', justifyContent: 'center' },
  slip: { flex: 1, backgroundColor: '#FFFDF6', borderWidth: 1.5, borderColor: '#CDB98C', alignItems: 'center', justifyContent: 'center', padding: 8, transform: [{ rotate: '-1.5deg' }] },
  slipSmall: { fontFamily: T.type, fontSize: 16, color: T.stamp },
  slipText: { fontFamily: T.type, fontSize: 16.5, lineHeight: 21, color: T.ink, textAlign: 'center' },
  word: { fontFamily: T.title, color: T.ink, textAlign: 'center' },
  telegram: { fontFamily: T.type, fontSize: 19, lineHeight: 26, color: T.ink, textAlign: 'center' },
  photos: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
  counter: { alignSelf: 'center', backgroundColor: T.ink, borderRadius: 6, borderWidth: 3, borderColor: T.brass, paddingHorizontal: 18, paddingVertical: 2 },
  counterText: { fontFamily: T.title, fontSize: 54, lineHeight: 62, color: '#FFE9B8', letterSpacing: 3 },
  countRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  countName: { width: 100, fontFamily: T.type, fontSize: 18, color: T.ink },
  countNum: { fontFamily: T.title, fontSize: 24, color: T.stamp },
  input: { minHeight: 60, borderBottomWidth: 3, borderColor: T.ink, backgroundColor: '#FFFDF6', fontFamily: T.type, fontSize: 26, color: T.ink, textAlign: 'center', paddingHorizontal: 10 },
  wordCard: { flex: 1, borderWidth: 3, backgroundColor: '#FFFDF6', alignItems: 'center', justifyContent: 'center', padding: 8, minHeight: 78, gap: 3 },
  wordLabel: { fontFamily: T.type, fontSize: 14, color: T.soft },
  tr: { flexDirection: 'row', alignItems: 'center', minHeight: 38, borderBottomWidth: 1, borderBottomColor: '#CDB98C', gap: 6 },
  th: { fontFamily: T.title, fontSize: 15, color: T.ink },
  thNum: { fontFamily: T.title, fontSize: 15, color: T.ink, width: 48, textAlign: 'right' },
  td: { fontFamily: T.type, fontSize: 18, color: T.ink },
  tdNum: { fontFamily: T.type, fontSize: 19, color: T.ink, width: 48, textAlign: 'right' },
});
