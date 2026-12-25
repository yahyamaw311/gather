import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { FadeIn, FadeInDown, FadeInUp, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { hasImage } from '@/assets/images';
import type { GameSounds } from '@/core/audio/useGameSounds';
import { haptic } from '@/core/haptics';
import type { Player } from '@/core/players/types';
import type { Setup } from '@/core/session/setup';
import { useTicker } from '@/core/session/useTicker';
import { clock } from '@/core/time';
import { Enter } from '@/core/ui/Enter';
import { ArtSlot } from '@/core/ui/ArtSlot';
import { HoldSecret } from '@/core/ui/HoldSecret';
import { Icon } from '@/core/ui/icons';
import { Tap } from '@/core/ui/Tap';
import { fitFont, Txt } from '@/core/ui/Txt';
import { listNames } from '@/i18n';
import { useScreen } from '@/core/ui/useScreen';
import { Chart, Globe, Route } from './art';
import { placeOf } from './content/places';
import { canAccuse, currentPlayer, finalists, passes, ranking, voters, type Action, type Options, type State } from './logic/engine';
import { Scene } from './scenes';
import type { sounds as bank } from './sounds';
import { S } from './strings';
import { T } from './theme';
import { Destinations, H1, P, Page, Pass, PostStamp, RoundStamp, Sheet, Tags } from './ui';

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

export function TitleScreen({ canResume, onPlay, onResume, onRules, onQuit }: { canResume: boolean; onPlay: () => void; onResume: () => void; onRules: () => void; onQuit: () => void }) {
  const { width, height } = useScreen();
  const insets = useSafeAreaInsets();
  const g = Math.min(width * 0.82, height * 0.4, 420);
  const f = Math.min((width * 0.94 - 36) / 6.9, 66);
  return (
    <View style={styles.fill}>
      <ArtSlot slot="hero.espion" style={StyleSheet.absoluteFill}><Chart /></ArtSlot>
      {/* Le haut de l'image est sombre, la carte des autres écrans est claire. */}
      {hasImage('hero.espion') ? <StatusBar style="light" /> : null}
      <Tap onPress={onQuit} label={S.hub} style={[styles.corner, { top: insets.top + 6 }]} testID="quit"><Icon name="back" size={26} color={T.navy} /></Tap>
      <View style={[styles.title, { paddingTop: insets.top + 60, paddingBottom: insets.bottom + 18 }]}>
        <Enter entering={ZoomIn.duration(420)}><Globe size={g} /></Enter>
        <View accessible accessibilityRole="header" accessibilityLabel={S.name} style={styles.logoBox}>
          <View style={[styles.logoLine, styles.logoTop]}><Txt maxFontSizeMultiplier={1} style={[styles.logo, { fontSize: f * 1.16, lineHeight: f * 1.24, letterSpacing: f * 0.26, paddingLeft: f * 0.26 }]}>TERRA</Txt></View>
          <View style={styles.logoLine}><Txt numberOfLines={1} maxFontSizeMultiplier={1} style={[styles.logo, { fontSize: f, lineHeight: f * 1.15, color: '#FFFFFF', letterSpacing: f * 0.08 }]}>INCOGNITO</Txt></View>
        </View>
        <View style={styles.tagline}><P center>{S.tagline}</P></View>
        <View style={{ flex: 1 }} />
        <View style={{ alignSelf: 'stretch', gap: 9, maxWidth: 460, width: '100%', marginHorizontal: 'auto' }}>
          {canResume ? <Pass label={S.resume} icon="play" onPress={onResume} testID="resume" /> : null}
          <Pass label={S.play} tone={canResume ? 'marine' : 'corail'} onPress={onPlay} testID="play" />
          <Pass small label={S.rules} tone="papier" icon="help" onPress={onRules} testID="rules" />
        </View>
      </View>
    </View>
  );
}

export function SetupScreen({ setup, onStart, onBack, onManage }: { setup: Setup<Options>; onStart: () => void; onBack: () => void; onManage: () => void }) {
  const { options: o, setOption } = setup;
  return (
    <Page
      title={S.setupTitle} sub={setup.missing ? S.needMore(setup.missing) : setup.tooMany ? S.tooMany(setup.tooMany) : S.setupCount(setup.count)} onQuit={onBack}
      foot={<Pass label={S.start} icon="play" onPress={onStart} disabled={!setup.valid} sound="chime" testID="start" />}
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16, flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: 18, gap: 12, paddingVertical: 8 }}>
        {setup.group.map((p) => (
          <Tap key={p.id} onPress={() => setup.toggle(p.id)} role="checkbox" checked={setup.isIn(p.id)} label={p.name} hapticKind="select"><PostStamp player={p} size={74} off={!setup.isIn(p.id)} /></Tap>
        ))}
        <Tap onPress={onManage} label={S.manage} style={styles.manage} testID="manage"><Icon name="plus" size={30} color={T.navy} weight={3} /></Tap>
      </ScrollView>
      <Tags label={S.duration} value={o.seconds} onChange={(v) => setOption('seconds', v)} options={[300, 480, 600].map((v) => ({ value: v, label: S.min(v / 60) }))} />
      <Tags label={S.board} help={S.boardHelp} value={o.board} onChange={(v) => setOption('board', v)} options={[12, 20, 30].map((v) => ({ value: v, label: String(v) }))} />
      <Tags label={S.majority} value={o.majority} onChange={(v) => setOption('majority', v)} options={(['majorite', 'unanime'] as const).map((v) => ({ value: v, label: S.majorities[v] }))} />
      <Tags label={S.last} help={S.lastHelp} value={o.lastChance} onChange={(v) => setOption('lastChance', v)} options={[{ value: true, label: S.with }, { value: false, label: S.without }]} />
    </Page>
  );
}

/** Couverture de passeport, fermée. */
function PassportCover({ width, height }: { width: number; height: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 240 320" preserveAspectRatio="none">
      <Rect x={2} y={2} width={236} height={316} rx={16} fill={T.navy} /><Rect x={2} y={2} width={22} height={316} rx={10} fill={T.ink} />
      <G stroke={T.gold} strokeWidth={4} fill="none"><Rect x={36} y={18} width={186} height={284} rx={8} strokeWidth={2} /><Circle cx={129} cy={132} r={50} /><Path d="M129 82V182M79 132H179M129 82Q92 132 129 182M129 82Q166 132 129 182M88 104H170M88 160H170" strokeWidth={2.6} /><Path d="M64 146Q74 206 129 214Q184 206 194 146" strokeWidth={5} /></G>
      <Path d="M66 48H192M84 246H174M100 264H158" stroke={T.gold} strokeWidth={9} strokeLinecap="round" />
    </Svg>
  );
}

export function BoardingScreen({ state, dispatch, sounds, onQuit, onRules }: PlayProps) {
  const id = currentPlayer(state)!;
  const player = playerOf(state, id);
  const { width, height } = useScreen();
  const [seen, setSeen] = useState(false);
  const w = Math.min(width - 56, 360);
  const h = Math.min(w * 1.16, height * 0.46);
  const spy = id === state.spy;
  const place = placeOf(state.place);
  const role = state.roles[id];
  return (
    <Page
      title={S.passTo} sub={`${S.trip(state.trip)} · ${S.seat(state.turn + 1, state.players.length)}`} onQuit={onQuit} onRules={onRules} center
      foot={<Pass label={state.turn + 1 < state.players.length ? S.seen : S.allSeen} icon="check" disabled={!seen} onPress={() => dispatch({ t: 'vu' })} testID="next" />}
    >
      <View style={{ alignItems: 'center' }}><PostStamp player={player} size={Math.min(112, height * 0.13)} /></View>
      <HoldSecret label={S.holdA11y} onReveal={() => { setSeen(true); sounds.play('reveal', 0.8); }} style={{ alignSelf: 'center', gap: 10 }}>
        {(held) => (
          <>
            {held ? (
              <View style={[styles.open, { width: w, height: h }]} testID="secret">
                {spy ? (
                  <>
                    <View style={[styles.unknown, { height: h * 0.44 }]}><Txt maxFontSizeMultiplier={1} style={{ fontFamily: T.title, fontSize: h * 0.34, lineHeight: h * 0.42, color: T.gold, paddingTop: h * 0.05 }}>?</Txt></View>
                    <View style={styles.openText}><Txt style={[styles.place, { color: T.coralDark, fontSize: 25, lineHeight: 28 }]}>{S.spyTitle}</Txt><P center style={{ fontSize: 18, lineHeight: 22 }}>{S.spyText}</P></View>
                  </>
                ) : (
                  <>
                    <Scene family={place.family} width={w - 12} height={h * 0.44} radius={8} />
                    <View style={styles.openText}>
                      <Txt numberOfLines={2} style={[styles.place, { fontSize: fitFont(place.name, { width: w - 40, max: 32, min: 20, ratio: 0.56, lines: 2 }), lineHeight: 34 }]}>{place.name}</Txt>
                      <Txt style={styles.roleLabel}>{S.youAre}</Txt>
                      <Txt numberOfLines={2} style={styles.role}>{role}</Txt>
                    </View>
                  </>
                )}
              </View>
            ) : <PassportCover width={w} height={h} />}
            <P center>{held ? S.release : S.hold}</P>
          </>
        )}
      </HoldSecret>
    </Page>
  );
}

export function QuestionsScreen({ state, dispatch, sounds, onQuit, onRules, onPlaces, resumed }: PlayProps & { onPlaces: () => void }) {
  const [paused, setPaused] = useState(resumed);
  const { width, height } = useScreen();
  const left = state.remaining;
  const total = Math.max(state.options.seconds, left);
  const spent = total - left;
  useTicker(!paused, () => {
    dispatch({ t: 'tick' });
    if (left <= 11 && left > 1) { sounds.play('tick'); haptic('medium'); } else if (left === 61) sounds.play('chime', 0.6);
  });
  const w = Math.min(width - 64, 480);
  const can = canAccuse(state).length > 0;
  const example = S.examples[Math.floor(spent / 20) % S.examples.length]!;
  return (
    <Page
      title={S.flight} sub={paused ? S.paused : S.trip(state.trip)} onQuit={onQuit} onRules={onRules} center
      foot={
        <>
          <Pass label={can ? S.accuse : S.noAccuse} icon="eye" disabled={!can} onPress={() => dispatch({ t: 'accuser' })} testID="accuse" />
          <Pass small tone="marine" label={S.claim} icon="help" onPress={() => dispatch({ t: 'seDevoile' })} testID="claim" />
        </>
      }
    >
      <Sheet style={{ alignItems: 'center' }}>
        <Route width={w} part={spent / total} />
        <View style={[styles.clock, left <= 10 && { backgroundColor: '#C94722' }]}><Txt accessibilityRole="timer" maxFontSizeMultiplier={1} style={[styles.clockText, { fontSize: Math.min(64, height * 0.08), lineHeight: Math.min(74, height * 0.09) }]}>{clock(left)}</Txt></View>
        <View style={{ flexDirection: 'row', gap: 8, alignSelf: 'stretch' }}>
          <Tap onPress={() => setPaused(!paused)} label={paused ? S.go : S.pause} style={styles.mini} testID="pause"><Icon name={paused ? 'play' : 'pause'} size={20} color={T.navy} /><Txt numberOfLines={1} style={styles.miniText}>{paused ? S.go : S.pause}</Txt></Tap>
          <Tap onPress={() => dispatch({ t: 'temps', seconds: 60 })} label={S.more} style={styles.mini}><Txt numberOfLines={1} style={styles.miniText}>{S.more}</Txt></Tap>
        </View>
      </Sheet>
      {spent < 25 ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <PostStamp player={playerOf(state, state.first)} size={76} />
          <View style={{ flex: 1, gap: 2 }}><P style={{ fontFamily: T.title }}>{S.firstAsk(nameOf(state, state.first))}</P><P style={{ fontSize: 17, lineHeight: 21 }}>{S.firstHelp}</P></View>
        </View>
      ) : (
        <Enter key={example} entering={FadeIn.duration(400)} style={styles.example}><Txt style={styles.roleLabel}>{S.example}</Txt><P center style={{ fontSize: 22, lineHeight: 27 }}>{example}</P></Enter>
      )}
      <Tap onPress={onPlaces} label={S.places} style={styles.placesBtn} testID="places">
        <View style={{ flexDirection: 'row' }}>{(['mer', 'ville', 'histoire'] as const).map((f, i) => <View key={f} style={{ marginLeft: i ? -14 : 0, borderWidth: 2, borderColor: T.paper, borderRadius: 8, transform: [{ rotate: `${(i - 1) * 7}deg` }] }}><Scene family={f} width={40} height={40} radius={6} /></View>)}</View>
        <Txt style={[styles.miniText, { flex: 1, fontSize: 20 }]}>{`${S.places} (${state.board.length})`}</Txt>
        <Icon name="forward" size={22} color={T.navy} weight={3} />
      </Tap>
    </Page>
  );
}

function People({ state, ids, selected, onToggle, prefix, multi = false }: { state: State; ids: readonly string[]; selected: readonly string[]; onToggle: (id: string) => void; prefix: string; multi?: boolean }) {
  const { width } = useScreen();
  const cols = ids.length > 6 ? 4 : 3;
  const size = Math.min(104, (Math.min(width, 580) - 32 - (cols - 1) * 14) / cols);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 14 }}>
      {ids.map((id) => (
        <Tap key={id} onPress={() => onToggle(id)} role={multi ? 'checkbox' : 'radio'} checked={selected.includes(id)} selected={selected.includes(id)} label={nameOf(state, id)} hapticKind="select" sound="stamp" testID={`${prefix}-${nameOf(state, id)}`}><PostStamp player={playerOf(state, id)} size={size} on={selected.includes(id)} /></Tap>
      ))}
    </View>
  );
}

export function AccuseScreen({ state, dispatch, onQuit, onRules }: PlayProps) {
  const [accuser, setAccuser] = useState<string | null>(null);
  const [suspect, setSuspect] = useState<string | null>(null);
  return (
    <Page
      title={S.accuseTitle} onQuit={onQuit} onRules={onRules} center
      foot={
        <>
          {accuser ? <Pass label={suspect ? S.confirmAccuse(nameOf(state, suspect)) : S.whom(nameOf(state, accuser))} disabled={!suspect} onPress={() => suspect && dispatch({ t: 'designe', accuser, suspect })} testID="accuse-ok" /> : null}
          <Pass small tone="papier" icon="close" label={S.cancel} onPress={() => (accuser ? (setAccuser(null), setSuspect(null)) : dispatch({ t: 'annule' }))} testID="cancel" />
        </>
      }
    >
      <H1>{accuser ? S.whom(nameOf(state, accuser)) : S.who}</H1>
      {accuser ? (
        <People key="b" state={state} ids={state.players.map((p) => p.id).filter((id) => id !== accuser)} selected={suspect ? [suspect] : []} onToggle={setSuspect} prefix="suspect" />
      ) : (
        <><People key="a" state={state} ids={canAccuse(state)} selected={[]} onToggle={setAccuser} prefix="accuser" /><P center style={{ fontSize: 17 }}>{S.whoHelp}</P></>
      )}
    </Page>
  );
}

export function VoteScreen({ state, dispatch, onQuit, onRules }: PlayProps) {
  const [agree, setAgree] = useState<string[]>([state.accuser!]);
  const all = voters(state);
  const need = state.options.majority === 'unanime' ? all.length : Math.floor(all.length / 2) + 1;
  const toggle = (id: string) => { if (id !== state.accuser) setAgree((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id])); };
  return (
    <Page title={S.voteTitle} sub={S.voteCount(agree.length, need)} onQuit={onQuit} onRules={onRules} center foot={<Pass label={S.voteOk} icon="check" onPress={() => dispatch({ t: 'vote', agree })} testID="vote-ok" />}>
      <Sheet style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <PostStamp player={playerOf(state, state.suspect!)} size={92} />
        <Txt style={[styles.place, { flex: 1, textAlign: 'left', fontSize: 25, lineHeight: 29 }]}>{S.voteText(nameOf(state, state.suspect!))}</Txt>
      </Sheet>
      <P center style={{ fontSize: 17 }}>{S.voteHelp}</P>
      <People state={state} ids={all} selected={agree} onToggle={toggle} prefix="agree" multi />
    </Page>
  );
}

export function ResultScreen({ state, dispatch, onQuit, onRules }: PlayProps) {
  const ok = passes(state);
  return (
    <Page title={S.voteTitle} onQuit={onQuit} onRules={onRules} center foot={<Pass label={ok ? S.open : S.back} onPress={() => dispatch({ t: 'suite' })} testID="continue" />}>
      <View style={{ alignItems: 'center' }}><PostStamp player={playerOf(state, state.suspect!)} size={140} /></View>
      <H1>{ok ? S.passed : S.failed}</H1>
      <P center>{ok ? S.passedText(nameOf(state, state.suspect!)) : S.failedText}</P>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>{voters(state).map((id) => <PostStamp key={id} player={playerOf(state, id)} size={54} on={state.agree.includes(id)} off={!state.agree.includes(id)} />)}</View>
    </Page>
  );
}

export function FinalScreen({ state, dispatch, onQuit, onRules }: PlayProps) {
  const [picked, setPicked] = useState<string[]>([]);
  const label = picked.length === 0 ? S.finalNone : picked.length === 1 ? S.confirmAccuse(nameOf(state, picked[0]!)) : S.finalTie(picked.length);
  return (
    <Page title={S.finalTitle} sub={clock(0)} onQuit={onQuit} onRules={onRules} center foot={<Pass label={label} tone={picked.length ? 'corail' : 'marine'} onPress={() => dispatch({ t: 'mainLevee', targets: picked })} testID="final-ok" />}>
      <Sheet><P center>{state.runoff ? S.finalRunoff : S.finalText}</P></Sheet>
      <People state={state} ids={finalists(state)} selected={picked} onToggle={(id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))} prefix="final" multi />
    </Page>
  );
}

export function VerdictScreen({ state, dispatch, sounds, onQuit, onRules }: PlayProps) {
  const id = state.suspect!;
  const spy = id === state.spy;
  const { width, height } = useScreen();
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => { setShown(true); sounds.play('stamp'); haptic(spy ? 'success' : 'error'); }, 1500);
    return () => clearTimeout(timer);
    // Mise en scène jouée une seule fois.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const w = Math.min(width - 60, 340);
  return (
    <Page title={S.verdictTitle} sub={nameOf(state, id)} onQuit={onQuit} onRules={onRules} center foot={shown ? <Pass label={S.next} onPress={() => dispatch({ t: 'suite' })} testID="continue" /> : <View style={{ height: 60 }} />}>
      <View style={[styles.open, { width: w, height: Math.min(w * 1.1, height * 0.44), alignSelf: 'center', justifyContent: 'center' }]}>
        <Svg width={w - 12} height={Math.min(w * 1.1, height * 0.44) - 12} viewBox="0 0 300 330" preserveAspectRatio="none" style={{ position: 'absolute', left: 6, top: 6 }}><G stroke="#D9E6DF" strokeWidth={5} fill="none">{Array.from({ length: 12 }, (_, i) => <Path key={i} d={`M0 ${14 + i * 28}q38 -14 75 0t75 0t75 0t75 0`} />)}</G></Svg>
        <PostStamp player={playerOf(state, id)} size={Math.min(130, height * 0.15)} />
        <View style={{ minHeight: 130, justifyContent: 'center' }}>{shown ? <RoundStamp text={spy ? S.isSpy : S.notSpy} size={Math.min(168, height * 0.2)} delay={0} tone={spy ? T.coralDark : T.forest} /> : null}</View>
      </View>
      <View style={{ minHeight: 52 }}>{shown ? <Enter entering={FadeInUp.delay(250).duration(250)}><P center>{spy ? S.isSpyText : S.notSpyText}</P></Enter> : null}</View>
    </Page>
  );
}

export function ClaimScreen({ state, dispatch, onQuit, onRules }: PlayProps) {
  const [me, setMe] = useState<string | null>(null);
  return (
    <Page
      title={S.claimTitle} onQuit={onQuit} onRules={onRules} center
      foot={<><Pass label={me ? S.claimOk(nameOf(state, me)) : S.claimPick} icon="check" disabled={!me} onPress={() => me && dispatch({ t: 'jeSuis', id: me })} testID="claim-ok" /><Pass small tone="papier" icon="close" label={S.cancel} onPress={() => dispatch({ t: 'annule' })} testID="cancel" /></>}
    >
      <Sheet><P center>{S.claimText}</P></Sheet>
      <People state={state} ids={state.players.map((p) => p.id)} selected={me ? [me] : []} onToggle={setMe} prefix="claim" />
    </Page>
  );
}

export function GuessScreen({ state, dispatch, onQuit, onRules }: PlayProps) {
  const [place, setPlace] = useState<string | null>(null);
  return (
    <Page title={S.guessTitle} onQuit={onQuit} onRules={onRules} foot={<Pass label={place ? S.guessOk(placeOf(place).name) : S.guessPick} icon="check" disabled={!place} onPress={() => place && dispatch({ t: 'devine', place })} testID="guess-ok" />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}><PostStamp player={playerOf(state, state.spy)} size={70} /><P style={{ flex: 1, fontFamily: T.title }}>{S.guessText(nameOf(state, state.spy))}</P></View>
      <Destinations board={state.board} selected={place} onPick={setPlace} />
    </Page>
  );
}

export function ReportScreen({ state, dispatch, onNext, onQuit, onRules }: PlayProps & { onNext: () => void }) {
  const { width, height } = useScreen();
  const place = placeOf(state.place);
  const w = Math.min(width - 32, 548);
  return (
    <Page title={S.reportTitle} sub={S.trip(state.trip)} onQuit={onQuit} onRules={onRules} foot={<><Pass label={S.nextTrip} onPress={onNext} sound="chime" testID="next-trip" /><Pass small tone="papier" icon="check" label={S.stop} onPress={() => dispatch({ t: 'clore' })} testID="stop" /></>}>
      <Enter entering={FadeInDown.duration(320)} style={styles.poster}>
        <Scene family={place.family} width={w - 16} height={Math.min(w * 0.5, height * 0.24)} radius={8} />
        <Txt numberOfLines={1} style={[styles.place, { paddingVertical: 8, fontSize: fitFont(place.name, { width: w - 40, max: 34, min: 20, ratio: 0.6 }), lineHeight: 38 }]}>{place.name.toUpperCase()}</Txt>
      </Enter>
      <H1 testID="trip-winner">{S.wins[state.winner!]}</H1>
      <P center>{S.reasons[state.reason!]}{state.guess && state.guess !== state.place ? ` ${S.guessed(placeOf(state.guess).name)}.` : ''}</P>
      <Sheet style={{ gap: 0, paddingVertical: 8 }}>
        {ranking(state).map((r) => {
          const spy = r.id === state.spy;
          return (
            <View key={r.id} style={styles.row}>
              <View style={{ flex: 1 }}><Txt numberOfLines={1} style={styles.rowName}>{nameOf(state, r.id)}</Txt><Txt numberOfLines={2} style={[styles.rowRole, spy && { color: T.coralDark }]}>{spy ? S.isSpy : state.roles[r.id]}</Txt></View>
              {state.gains[r.id] ? <Txt style={styles.gain}>{`+${state.gains[r.id]}`}</Txt> : null}
              <Txt style={styles.score}>{r.score}</Txt>
            </View>
          );
        })}
      </Sheet>
    </Page>
  );
}

export function EndScreen({ state, onReplay, onSetup, onQuit, onRules }: PlayProps & { onReplay: () => void; onSetup: () => void }) {
  const list = ranking(state);
  const best = list.filter((r) => r.rank === 1);
  return (
    <Page title={S.endTitle} sub={S.trips(state.trip)} onQuit={onQuit} onRules={onRules} foot={<><Pass label={S.replay} icon="replay" onPress={onReplay} testID="replay" /><Pass small tone="papier" icon="forward" label={S.change} onPress={onSetup} testID="change" /></>}>
      <View style={{ alignItems: 'center', justifyContent: 'center', minHeight: 230 }}>
        <Globe size={230} />
        <View style={{ position: 'absolute', flexDirection: 'row', gap: 10 }}>{best.slice(0, 3).map((r) => <Enter key={r.id} entering={ZoomIn.delay(200).duration(320)}><PostStamp player={playerOf(state, r.id)} size={best.length > 1 ? 84 : 116} /></Enter>)}</View>
      </View>
      <H1 testID="winner" style={{ fontSize: 27, lineHeight: 31 }}>{S.best(listNames(best.map((r) => nameOf(state, r.id))), best.length)}</H1>
      <Sheet style={{ gap: 0, paddingVertical: 8 }}>{list.map((r) => <View key={r.id} style={styles.row}><Txt style={[styles.score, { textAlign: 'left', color: T.coralDark }]}>{r.rank}</Txt><Txt numberOfLines={1} style={[styles.rowName, { flex: 1 }]}>{nameOf(state, r.id)}</Txt><Txt style={[styles.rowName, { fontFamily: T.monoBold, fontSize: 18 }]}>{S.points(r.score)}</Txt></View>)}</Sheet>
    </Page>
  );
}

const styles = StyleSheet.create({
  tagline: { marginTop: 10, maxWidth: 340, backgroundColor: T.paper, borderRadius: 6, paddingHorizontal: 14, paddingVertical: 6 },
  fill: { flex: 1, zIndex: 0, backgroundColor: T.sea },
  corner: { position: 'absolute', left: 12, width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', backgroundColor: T.paper, borderWidth: 3, borderColor: T.navy, zIndex: 3 },
  title: { flex: 1, alignItems: 'center', paddingHorizontal: 16 },
  logoBox: { alignItems: 'center', marginTop: -10 },
  logo: { fontFamily: T.title, color: T.navy, textAlign: 'center', paddingTop: 6 },
  logoTop: { backgroundColor: T.paper, marginBottom: -3 },
  logoLine: { backgroundColor: '#C94722', paddingHorizontal: 16, borderRadius: 6 },
  manage: { width: 74, height: 92, borderWidth: 2.5, borderStyle: 'dashed', borderColor: T.navy, alignItems: 'center', justifyContent: 'center', borderRadius: 6 },
  open: { backgroundColor: T.paper, borderRadius: 14, borderWidth: 4, borderColor: T.navy, padding: 2, alignItems: 'center', overflow: 'hidden' },
  openText: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, paddingHorizontal: 12 },
  unknown: { alignSelf: 'stretch', backgroundColor: T.navy, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  place: { fontFamily: T.title, color: T.navy, textAlign: 'center', paddingTop: 4 },
  roleLabel: { fontFamily: T.mono, fontSize: 14, color: T.soft },
  role: { fontFamily: T.title, fontSize: 22, lineHeight: 26, color: T.coralDark, textAlign: 'center' },
  clock: { backgroundColor: T.ink, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 4 },
  clockText: { fontFamily: T.title, color: '#FFE6A3', paddingTop: 6, letterSpacing: 2, minWidth: 150, textAlign: 'center' },
  mini: { flex: 1, minHeight: 48, borderRadius: 10, borderWidth: 2, borderColor: T.navy, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  miniText: { fontFamily: T.title, fontSize: 18, color: T.navy, paddingTop: 4 },
  example: { alignItems: 'center', minHeight: 76, justifyContent: 'center' },
  placesBtn: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, backgroundColor: T.paper, borderRadius: 12, borderWidth: 2, borderColor: T.navy, paddingHorizontal: 12, paddingVertical: 6 },
  poster: { backgroundColor: T.paper, padding: 6, borderRadius: 12, borderWidth: 2, borderColor: T.navy, alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 46, borderBottomWidth: 1.4, borderBottomColor: '#E6D6AE', borderStyle: 'dashed' },
  rowName: { fontFamily: T.title, fontSize: 20, color: T.navy, paddingTop: 4 },
  rowRole: { fontFamily: T.text, fontSize: 15, color: T.soft },
  gain: { fontFamily: T.monoBold, fontSize: 17, color: T.forest },
  score: { fontFamily: T.monoBold, fontSize: 21, color: T.navy, minWidth: 34, textAlign: 'right' },
});
