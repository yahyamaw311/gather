import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, FadeInUp, interpolate, useAnimatedStyle, useSharedValue, withTiming, ZoomIn, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { hasImage } from '@/assets/images';
import { narrate, stopNarration } from '@/core/audio/narrator';
import { haptic } from '@/core/haptics';
import { Avatar } from '@/core/players/Avatar';
import type { Setup } from '@/core/session/setup';
import { useTicker } from '@/core/session/useTicker';
import { useSettings } from '@/core/settings/store';
import { clock } from '@/core/time';
import { ArtSlot } from '@/core/ui/ArtSlot';
import { HoldSecret } from '@/core/ui/HoldSecret';
import { Icon } from '@/core/ui/icons';
import { useFollow, useLoop } from '@/core/ui/motion';
import { Tap } from '@/core/ui/Tap';
import { fitFont, Txt } from '@/core/ui/Txt';
import { tally } from '@/core/vote';
import { listNames } from '@/i18n';
import { HowlingWolf, Scales } from './art';
import { CardBack, RoleCard } from './cards';
import { ROLES } from './content/roles';
import { alive, candidates, currentPlayer, isWolf, loverOf, mixedLovers, targets, victory, type Options, type State } from './logic/engine';
import { balance, isValid, maxWolves, SPECIALS, suggest, villagers, type Composition, type RoleId, type SpecialId } from './logic/roles';
import { FlipCard, nameOf, playerOf, Table, type PlayProps } from './parts';
import { Valley } from './scene';
import { S, voice } from './strings';
import { T } from './theme';
import { Arch, Banners, Crest, Page, Ribbon, Tale, Title, Token } from './ui';

export type { PlayProps } from './parts';

// --- Titre -------------------------------------------------------------------------------------------
export function TitleScreen({ canResume, onPlay, onResume, onRules, onQuit }: { canResume: boolean; onPlay: () => void; onResume: () => void; onRules: () => void; onQuit: () => void }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const breathe = useLoop(4200);
  const wolf = useAnimatedStyle(() => ({ transform: [{ translateY: breathe.value * 3 }] }));
  const size = Math.min(width * 0.78, height * 0.36);
  return (
    <View style={styles.fill}>
      <ArtSlot slot="hero.loup-garou" style={StyleSheet.absoluteFill}>
        <Valley light={0} night={4} />
      </ArtSlot>
      {hasImage('hero.loup-garou') ? <Svg width={width} height={height * 0.24} viewBox="0 0 100 40" preserveAspectRatio="none" style={styles.ground}><Path d="M0 4Q34 0 62 8T100 16V40H0Z" fill="#050817" /></Svg> : null}
      <Animated.View style={[{ position: 'absolute', left: -size * 0.1, bottom: height * 0.2, pointerEvents: 'none' }, wolf]}><HowlingWolf width={size} color="#050817" /></Animated.View>
      <Crest onQuit={onQuit} />
      <View style={[styles.title, { paddingBottom: insets.bottom + 18 }]}>
        <Txt accessibilityRole="header" style={[styles.logo, { fontSize: Math.min(108, width * 0.23), lineHeight: Math.min(108, width * 0.23) * 1.1 }]}>{S.name}</Txt>
        <Tale style={{ fontFamily: T.bold, fontSize: 20, textShadowColor: T.deep, textShadowRadius: 8 }}>{S.tagline}</Tale>
        <View style={{ flex: 1 }} />
        <View style={styles.titleButtons}>
          {canResume ? <Ribbon label={S.resume} icon="play" onPress={onResume} testID="resume" /> : null}
          <Ribbon label={S.play} tone={canResume ? 'nuit' : 'braise'} onPress={onPlay} testID="play" />
          <Ribbon small label={S.rules} tone="nuit" icon="help" onPress={onRules} testID="rules" />
        </View>
      </View>
    </View>
  );
}

// --- Préparation -------------------------------------------------------------------------------------
/** Composition réellement jouée : celle du groupe si elle reste valable, sinon la proposition. */
export function compositionFor(options: Options, players: number): Composition {
  return options.composition && isValid(options.composition, players) ? options.composition : suggest(players);
}

export function SetupScreen({ setup, onStart, onBack, onManage }: { setup: Setup<Options>; onStart: () => void; onBack: () => void; onManage: () => void }) {
  const { width } = useWindowDimensions();
  const { options: o, setOption, count } = setup;
  const n = Math.max(6, Math.min(16, count));
  const c = compositionFor(o, n);
  const custom = o.composition !== null && isValid(o.composition, n);
  const change = (next: Composition) => isValid(next, n) && setOption('composition', next);
  const lean = balance(c, n);
  const card = Math.min(96, (Math.min(width, 560) - 36 - 30) / 4);
  const free = villagers(c, n);
  const flip = (r: SpecialId) => change({ ...c, specials: c.specials.includes(r) ? c.specials.filter((x) => x !== r) : [...c.specials, r] });
  return (
    <Page
      align="flex-start"
      scene={<Valley light={0} night={3} dim={0.45} calm />}
      crest={<Crest title={S.setupTitle} sub={setup.missing ? S.needMore(setup.missing) : setup.tooMany ? S.tooMany(setup.tooMany) : S.setupCount(count)} onQuit={onBack} />}
      foot={<Ribbon label={S.start} icon="play" onPress={onStart} disabled={!setup.valid} testID="start" />}
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -18, flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: 18, gap: 2, paddingVertical: 6 }}>
        {setup.group.map((p) => (
          <Tap key={p.id} onPress={() => setup.toggle(p.id)} role="checkbox" checked={setup.isIn(p.id)} label={p.name} hapticKind="select">
            <Token player={p} size={62} off={!setup.isIn(p.id)} gone={!setup.isIn(p.id)} />
          </Tap>
        ))}
        <Tap onPress={onManage} label={S.manage} style={styles.manage} testID="manage"><Icon name="plus" size={28} color={T.moon} weight={3} /></Tap>
      </ScrollView>
      <View style={styles.sectionHead}>
        <View style={{ flex: 1 }}>
          <Txt style={styles.section}>{S.cards}</Txt>
          <Txt style={styles.lean}>{S.balance[lean]}</Txt>
        </View>
        <Scales width={96} tilt={lean === 'loups' ? -13 : lean === 'village' ? 13 : 0} />
      </View>
      <View style={styles.cards}>
        <CardWithCount role="loup" width={card} count={c.loups} />
        {SPECIALS.map((r) => {
          const on = c.specials.includes(r);
          return (
            <Tap key={r} onPress={() => flip(r)} disabled={!on && free < 1} role="checkbox" checked={on} label={ROLES[r].name} hapticKind="select" style={{ opacity: on ? 1 : 0.42 }} testID={`role-${r}`}>
              <RoleCard role={r} width={card} />
              <View style={[styles.mark, { backgroundColor: on ? T.ember : '#2C3A70' }]}><Icon name={on ? 'check' : 'plus'} size={17} color={on ? T.ink : T.moon} weight={3.4} /></View>
            </Tap>
          );
        })}
        <CardWithCount role="villageois" width={card} count={free} />
      </View>
      <View style={styles.wolves}>
        <Tale style={{ flex: 1, textAlign: 'left' }}>{S.wolves}</Tale>
        <Step icon="minus" label={S.less} disabled={c.loups <= 1} onPress={() => change({ ...c, loups: c.loups - 1 })} />
        <Txt style={styles.wolfCount}>{c.loups}</Txt>
        <Step icon="plus" label={S.more} disabled={c.loups >= maxWolves(n) || free < 1} onPress={() => change({ ...c, loups: c.loups + 1 })} />
      </View>
      <Tale style={{ fontSize: 17, lineHeight: 21, textAlign: 'left' }}>{free > 0 ? S.villagersLeft(free) : S.noRoom}</Tale>
      {custom ? <Ribbon small tone="nuit" icon="replay" label={S.custom} onPress={() => setOption('composition', null)} /> : <Txt style={styles.proposed}>{S.proposed}</Txt>}
      <Banners label={S.vote} value={o.voteMode} onChange={(v) => setOption('voteMode', v)} options={(['leve', 'secret'] as const).map((v) => ({ value: v, label: S.votes[v] }))} />
      <Banners label={S.debate} value={o.debateSeconds} onChange={(v) => setOption('debateSeconds', v)} options={[120, 180, 300, 480].map((v) => ({ value: v, label: `${v / 60} min` }))} />
      <Banners label={S.reveal} value={o.showRoles ? 'oui' : 'non'} onChange={(v) => setOption('showRoles', v === 'oui')} options={(['oui', 'non'] as const).map((v) => ({ value: v, label: S.reveals[v] }))} />
      <VoiceTest />
    </Page>
  );
}

function CardWithCount({ role, width, count }: { role: RoleId; width: number; count: number }) {
  return (
    <View style={{ opacity: count === 0 ? 0.42 : 1 }} accessible accessibilityLabel={`${ROLES[role].name} : ${count}`}>
      <RoleCard role={role} width={width} />
      <View style={[styles.mark, { backgroundColor: T.moon }]}><Txt maxFontSizeMultiplier={1} style={styles.count}>{count}</Txt></View>
    </View>
  );
}
function Step({ icon, label, disabled, onPress }: { icon: 'minus' | 'plus'; label: string; disabled: boolean; onPress: () => void }) {
  return <Tap onPress={onPress} disabled={disabled} label={label} hapticKind="select" hitSlop={6} style={[styles.step, disabled && { opacity: 0.35 }]}><Icon name={icon} size={20} color={T.moon} weight={3.2} /></Tap>;
}

function VoiceTest() {
  const narrator = useSettings((s) => s.narrator);
  const change = useSettings((s) => s.set);
  useEffect(() => () => stopNarration(), []);
  return (
    <View style={styles.voice}>
      <Icon name="voice" size={28} color={T.moon} />
      <Tale style={{ flex: 1, textAlign: 'left', fontSize: 17, lineHeight: 21 }}>{narrator ? S.voice : S.voiceOff}</Tale>
      <Ribbon small label={narrator ? S.voiceTest : S.voiceOn} onPress={() => (narrator ? void narrate(S.voiceSample) : change({ narrator: true }))} />
    </View>
  );
}

// --- Distribution ------------------------------------------------------------------------------------
export function DealScreen({ state, dispatch, sounds, onQuit, onRules }: PlayProps) {
  const id = currentPlayer(state)!;
  const player = playerOf(state, id);
  const role = state.roles[id]!;
  const [seen, setSeen] = useState(false);
  const { width, height } = useWindowDimensions();
  const w = Math.min(width * 0.62, height * 0.3, 300);
  const pack = state.players.filter((p) => p.id !== id && isWolf(state, p.id)).map((p) => p.name);
  return (
    <Page
      scene={<Valley light={0} night={2} dim={0.25} calm />}
      crest={<Crest title={S.pass} sub={`${state.turn + 1} / ${state.players.length}`} onQuit={onQuit} onRules={onRules} />}
      foot={<Ribbon label={state.turn + 1 < state.players.length ? S.seen : S.allSeen} icon="check" disabled={!seen} onPress={() => dispatch({ t: 'vu' })} testID="next" />}
    >
      <Named player={player.name} avatar={<Avatar avatar={player.avatar} color={player.color} size={54} />} />
      <HoldSecret label={S.holdA11y} onReveal={() => { setSeen(true); sounds.play('reveal', 0.7); }} style={{ alignSelf: 'center', alignItems: 'center' }}>
        {(held, progress) => (
          <View style={{ alignItems: 'center', gap: 12 }}>
            {held ? <Turned progress={progress}><RoleCard role={role} width={w} /></Turned> : <CardBack width={w} />}
            <View style={{ minHeight: 104, justifyContent: 'center', maxWidth: 360 }}>
              {held ? (
                <View testID="secret">
                  <Tale style={{ fontFamily: T.bold }}>{ROLES[role].power}</Tale>
                  {role === 'loup' ? <Tale style={{ color: '#FFB8A8', fontFamily: T.bold }}>{pack.length ? S.pack(listNames(pack)) : S.alone}</Tale> : null}
                </View>
              ) : <Tale style={{ color: '#FFE3B5', fontFamily: T.bold }}>{S.hold}</Tale>}
            </View>
          </View>
        )}
      </HoldSecret>
    </Page>
  );
}
function Turned({ progress, children }: { progress: SharedValue<number>; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => ({ transform: [{ perspective: 900 }, { rotateY: `${interpolate(progress.value, [0, 1], [84, 0])}deg` }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}
function Named({ player, avatar }: { player: string; avatar: React.ReactNode }) {
  const { width } = useWindowDimensions();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
      {avatar}
      <Txt accessibilityRole="header" style={[styles.bigName, { fontSize: fitFont(player, { width: width - 130, max: 50, ratio: 0.5 }) }]}>{player}</Txt>
    </View>
  );
}

// --- Lettres de Cupidon --------------------------------------------------------------------------------
export function LettersScreen({ state, dispatch, sounds, onQuit, onRules, resumed }: PlayProps) {
  const id = currentPlayer(state)!;
  const player = playerOf(state, id);
  const lover = loverOf(state, id);
  const [seen, setSeen] = useState(false);
  const { width, height } = useWindowDimensions();
  const w = Math.min(width - 60, height * 0.44, 380);
  useEffect(() => {
    if (state.turn !== 0 || resumed) return;
    void narrate(`${voice.sleep('cupidon')} ${voice.letters()}`);
    return () => stopNarration();
    // Une seule annonce, à l'arrivée du premier écran.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Page
      scene={<Valley light={0} night={2} dim={0.3} calm />}
      crest={<Crest title={S.letterTitle} sub={`${state.turn + 1} / ${state.players.length}`} onQuit={onQuit} onRules={onRules} />}
      foot={<Ribbon label={state.turn + 1 < state.players.length ? S.letterSeen : S.letterLast} icon="check" disabled={!seen} onPress={() => dispatch({ t: 'vu' })} testID="next" />}
    >
      <Named player={player.name} avatar={<Avatar avatar={player.avatar} color={player.color} size={54} />} />
      <HoldSecret label={S.letterA11y} onReveal={() => { setSeen(true); sounds.play('reveal', 0.6); }} style={{ alignSelf: 'center' }}>
        {(held) => (
          <View style={{ width: w, height: w * 0.82 }}>
            <Envelope width={w} open={held} />
            {held ? (
              <Animated.View entering={FadeInUp.duration(220)} style={[styles.letter, { height: w * 0.7 }]} testID="secret">
                <Heart size={44} full={lover !== null} />
                <Txt style={styles.letterTitle}>{lover ? S.letterLove(nameOf(state, lover)) : S.letterFree}</Txt>
                <Txt style={styles.letterText}>{lover ? (mixedLovers(state) ? S.letterMixed : S.letterSame) : S.letterFreeText}</Txt>
              </Animated.View>
            ) : null}
          </View>
        )}
      </HoldSecret>
      <Tale style={{ color: '#FFE3B5', fontFamily: T.bold }}>{S.letterHold}</Tale>
    </Page>
  );
}
function Envelope({ width, open }: { width: number; open: boolean }) {
  return (
    <Svg width={width} height={width * 0.82} viewBox="0 0 300 246">
      {open ? <Path d="M8 92L150 6L292 92Z" fill="#CDB07A" stroke={T.ink} strokeWidth={3} /> : null}
      <Path d="M8 84H292V238H8Z" fill="#E4CB96" stroke={T.ink} strokeWidth={3} /><Path d="M8 238L122 150H178L292 238Z" fill="#D6BA80" stroke={T.ink} strokeWidth={2.4} />
      {open ? null : <><Path d="M8 84L150 184L292 84Z" fill="#EFDBAE" stroke={T.ink} strokeWidth={3} /><Circle cx={150} cy={172} r={28} fill={T.blood} /><Path d="M150 194Q122 176 128 160Q134 150 144 156L150 162L156 156Q166 150 172 160Q178 176 150 194Z" fill="#E46A78" /></>}
    </Svg>
  );
}
function Heart({ size, full }: { size: number; full: boolean }) {
  return <Svg width={size} height={size} viewBox="0 0 100 100"><Path d="M50 92C4 60 6 18 32 18Q46 18 50 32Q54 18 68 18C94 18 96 60 50 92Z" fill={full ? '#D93A52' : 'none'} stroke={full ? T.blood : '#B08A4A'} strokeWidth={7} strokeDasharray={full ? undefined : '10 9'} /></Svg>;
}

// --- Annonces : aube, vote, tir ------------------------------------------------------------------------
export function AnnounceScreen(props: PlayProps) {
  return props.state.announce?.kind === 'aube' ? <DawnScreen {...props} /> : <FateScreen {...props} />;
}

function DawnScreen(props: PlayProps) {
  const { state, sounds, resumed } = props;
  const [shown, setShown] = useState(resumed);
  const light = useSharedValue(resumed ? 1 : 0);
  const deaths = state.announce!.deaths;
  useEffect(() => {
    if (resumed) return;
    let on = true;
    const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
    void (async () => {
      await narrate(voice.sleep(state.steps[state.steps.length - 1]!));
      await pause(1600);
      if (!on) return;
      sounds.play('dawn');
      light.set(withTiming(1, { duration: 3600, easing: Easing.inOut(Easing.quad) }));
      await narrate(voice.dawn(state.day));
      await pause(500);
      if (!on) return;
      setShown(true);
      void narrate(deaths.length ? voice.lost(listNames(deaths.map((d) => nameOf(state, d.id)))) : voice.calm(state.day));
    })();
    return () => {
      on = false;
      stopNarration();
    };
    // Mise en scène jouée une seule fois.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!shown) {
    return <View style={styles.fill} testID="dawn"><Valley light={light} night={state.day} /></View>;
  }
  return <Fate {...props} />;
}

function FateScreen(props: PlayProps) {
  const { state, sounds } = props;
  const deaths = state.announce!.deaths;
  useEffect(() => {
    sounds.play(deaths.length ? 'death' : 'bell', 0.8);
    // Une seule fois.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <Fate {...props} />;
}

function Fate({ state, dispatch, sounds, onQuit, onRules }: PlayProps) {
  const { width, height } = useWindowDimensions();
  const { kind, deaths } = state.announce!;
  const over = !state.hunter && victory(state) !== null;
  const title = kind === 'aube'
    ? (deaths.length === 0 ? S.dawnCalm : deaths.length === 1 ? S.dawnOne : S.dawnMany(deaths.length))
    : kind === 'tir' ? S.shotOut : deaths.length ? S.voteOut : S.voteNone;
  const w = deaths.length === 1 ? Math.min(width * 0.5, height * 0.25, 220) : Math.min((width - 70) / 2, height * (deaths.length > 2 ? 0.14 : 0.2), 170);
  const label = state.hunter || over ? S.next : state.next === 'nuit' ? S.toNight : S.toDebate;
  return (
    <Page
      scene={<Valley light={1} sun={undefined} dim={0.12} />}
      crest={<Crest title={kind === 'vote' ? S.day(state.day) : S.day(state.day)} onQuit={onQuit} onRules={onRules} />}
      foot={<Ribbon label={label} icon="forward" onPress={() => dispatch({ t: 'suite' })} testID="continue" />}
    >
      <Arch style={{ alignSelf: 'stretch' }}>
        <Title testID="announce">{title}</Title>
        {deaths.length === 0 ? (
          <>
            <Lanterns />
            <Tale>{kind === 'aube' ? S.dawnCalmText : S.voteNoneText}</Tale>
          </>
        ) : (
          <View style={styles.fates}>
            {deaths.map((d, i) => (
              <View key={d.id} style={{ alignItems: 'center', gap: 4, maxWidth: w + 60 }}>
                {state.options.showRoles ? <FlipCard role={state.roles[d.id]!} width={w} delay={700 + i * 900} onFlip={() => sounds.play('reveal')} /> : <CardBack width={w} />}
                <View style={{ marginTop: -26 }}><Token player={playerOf(state, d.id)} size={54} gone /></View>
                <Tale style={{ fontSize: 17, lineHeight: 21 }}>{kind === 'aube' && d.cause !== 'chagrin' ? S.found(nameOf(state, d.id)) : S.causes[d.cause](nameOf(state, d.id))}</Tale>
              </View>
            ))}
          </View>
        )}
        {deaths.length > 0 && !state.options.showRoles ? <Tale>{S.hidden}</Tale> : null}
      </Arch>
    </Page>
  );
}

function Lanterns() {
  const t = useLoop(1800);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${(t.value - 0.5) * 8}deg` }] }));
  return (
    <View style={{ flexDirection: 'row', gap: 26 }}>
      {[0, 1, 2].map((i) => (
        <Animated.View key={i} style={[{ transformOrigin: 'top' }, style]}>
          <Svg width={44} height={72} viewBox="0 0 44 72">
            <Path d="M22 0V14" stroke={T.gold} strokeWidth={3} /><Path d="M8 22L22 12L36 22Z" fill={T.gold} /><Path d="M10 24H34L38 58H6Z" fill="#FFC163" /><Path d="M22 32Q31 44 22 54Q13 44 22 32Z" fill="#FFF3C9" /><Path d="M22 24V58M10 24L6 58H38L34 24Z" stroke={T.gold} strokeWidth={3} fill="none" /><Path d="M4 58H40V64H4Z" fill={T.gold} />
          </Svg>
        </Animated.View>
      ))}
    </View>
  );
}

// --- Tir du Chasseur -----------------------------------------------------------------------------------
export function HunterScreen({ state, dispatch, sounds, onQuit, onRules }: PlayProps) {
  const [id, setId] = useState<string | null>(null);
  return (
    <Page
      scene={<Valley light={1} dim={0.46} />}
      crest={<Crest title={S.hunterTitle} onQuit={onQuit} onRules={onRules} />}
      foot={<Ribbon tone="sang" label={id ? S.hunterGo(nameOf(state, id)) : S.hunterPick} disabled={!id} onPress={() => { if (!id) return; sounds.play('death'); haptic('heavy'); dispatch({ t: 'tir', target: id }); }} testID="hunter-ok" />}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <RoleCard role="chasseur" width={92} />
        <Tale style={{ flex: 1, textAlign: 'left', fontFamily: T.bold, color: '#FFF6E2' }}>{S.hunterText(nameOf(state, state.hunter!))}</Tale>
      </View>
      <Table state={state} ids={targets(state)} selected={id ? [id] : []} onToggle={setId} />
    </Page>
  );
}

// --- Débat ---------------------------------------------------------------------------------------------
export function DebateScreen({ state, dispatch, sounds, onQuit, onRules, resumed }: PlayProps) {
  const [paused, setPaused] = useState(resumed);
  const { width, height } = useWindowDimensions();
  const left = state.remaining;
  const total = Math.max(state.options.debateSeconds, left);
  const sun = useFollow(1 - left / total, 1000, Easing.linear);
  const hot = left <= 10;
  useTicker(!paused, () => {
    dispatch({ t: 'tick' });
    if (left <= 11 && left > 1) { sounds.play('bell', 0.5); haptic('medium'); } else if (left % 30 === 1) sounds.play('tick');
  });
  const alarm = useLoop(500, { active: hot && !paused, rest: 0 });
  const red = useAnimatedStyle(() => ({ opacity: hot ? 0.18 + alarm.value * 0.22 : 0 }));
  const living = alive(state);
  const size = living.length > 10 ? 42 : 50;
  return (
    <View style={styles.fill}>
      <Page
        align="flex-start"
        scene={<><Valley light={1} sun={sun} dim={0.24} /><SunPath width={width} height={height} /><Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: T.blood, pointerEvents: 'none' }, red]} /></>}
        crest={<Crest title={S.day(state.day)} sub={paused ? S.paused : S.debateHelp} onQuit={onQuit} onRules={onRules} />}
        foot={
          <>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Ribbon small tone="nuit" icon={paused ? 'play' : 'pause'} label={paused ? S.go : S.pause} onPress={() => setPaused(!paused)} style={{ flex: 1 }} testID="pause" />
              <Ribbon small tone="nuit" label={S.plus} onPress={() => dispatch({ t: 'temps', seconds: 30 })} style={{ flex: 1 }} />
            </View>
            <Ribbon label={S.toVote} icon="forward" onPress={() => dispatch({ t: 'finDebat' })} testID="to-vote" />
          </>
        }
      >
        <Txt accessibilityRole="timer" style={[styles.time, { marginTop: height * 0.1 }, hot && { color: '#FFF' }]}>{clock(left)}</Txt>
        <View style={{ flex: 1 }} />
        <View style={styles.square}>
          {living.map((id) => <Token key={id} player={playerOf(state, id)} size={size} />)}
        </View>
        {state.dead.length ? (
          <View style={styles.graves}>
            {state.dead.map((id) => <View key={id} style={styles.grave} accessible accessibilityLabel={nameOf(state, id)}><Avatar avatar={playerOf(state, id).avatar} color="#7D7466" size={26} /></View>)}
          </View>
        ) : null}
      </Page>
    </View>
  );
}
/** Arc pointillé que suit le soleil. */
function SunPath({ width, height }: { width: number; height: number }) {
  const at = (p: number) => `${width * (0.06 + p * 0.88)} ${height * 0.3 - Math.sin(Math.PI * (0.08 + p * 0.84)) * height * 0.24 + Math.min(width * 0.52, height * 0.3) / 2}`;
  const d = Array.from({ length: 25 }, (_, i) => `${i ? 'L' : 'M'}${at(i / 24)}`).join('');
  return <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}><Svg width={width} height={height}><Path d={d} stroke="#FFF6DC" strokeOpacity={0.75} strokeWidth={3} strokeDasharray="1 11" strokeLinecap="round" fill="none" /></Svg></View>;
}

// --- Vote ------------------------------------------------------------------------------------------------
export function VoteScreen(props: PlayProps) {
  return props.state.options.voteMode === 'secret' ? <SecretVote key={props.state.turn} {...props} /> : <HandsVote {...props} />;
}

function SecretVote({ state, dispatch, sounds, onQuit, onRules }: PlayProps) {
  const id = currentPlayer(state)!;
  const voter = playerOf(state, id);
  const [ready, setReady] = useState(false);
  const [target, setTarget] = useState<string | null>(null);
  const sub = state.runoff ? S.runoff : `${state.turn + 1} / ${alive(state).length}`;
  const cast = (to: string | null) => { sounds.play('vote'); dispatch({ t: 'vote', target: to }); };
  if (!ready) {
    return (
      <Page
        scene={<Valley light={1} dim={0.2} />}
        crest={<Crest title={S.voteTitle} sub={sub} onQuit={onQuit} onRules={onRules} />}
        foot={<Ribbon label={S.ready(voter.name)} icon="eye" onPress={() => setReady(true)} testID="ready" />}
      >
        <Arch style={{ alignSelf: 'center', width: '88%' }}>
          <Tale>{S.pass}</Tale>
          <Title style={{ fontSize: 50, lineHeight: 54 }}>{voter.name}</Title>
          <Avatar avatar={voter.avatar} color={voter.color} size={132} />
          <Urn size={84} />
        </Arch>
      </Page>
    );
  }
  return (
    <Page
      scene={<Valley light={1} dim={0.45} />}
      crest={<Crest title={S.voteTitle} sub={voter.name} onQuit={onQuit} onRules={onRules} />}
      foot={
        <>
          <Ribbon tone="sang" label={target ? S.voteFor(nameOf(state, target)) : S.votePick} disabled={!target} onPress={() => cast(target)} testID="vote-ok" />
          <Ribbon small tone="nuit" label={S.blank} onPress={() => cast(null)} testID="vote-blank" />
        </>
      }
    >
      <Table state={state} ids={candidates(state, id)} selected={target ? [target] : []} onToggle={setTarget} />
    </Page>
  );
}

function HandsVote({ state, dispatch, sounds, onQuit, onRules }: PlayProps) {
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const label = picked.length === 0 ? S.handsNone : picked.length === 1 ? S.handsOne(nameOf(state, picked[0]!)) : S.handsTie(picked.length);
  return (
    <Page
      scene={<Valley light={1} dim={0.4} />}
      crest={<Crest title={S.voteTitle} sub={state.runoff ? S.runoff : undefined} onQuit={onQuit} onRules={onRules} />}
      foot={<Ribbon tone={picked.length ? 'sang' : 'nuit'} label={label} onPress={() => { sounds.play('vote'); dispatch({ t: 'mainLevee', targets: picked }); }} testID="vote-ok" />}
    >
      <Tale style={{ fontFamily: T.bold, color: '#FFF6E2', textShadowColor: T.deep, textShadowRadius: 6 }}>{state.runoff ? S.handsRunoff : S.handsText}</Tale>
      <Table state={state} ids={candidates(state)} selected={picked} onToggle={toggle} />
    </Page>
  );
}
function Urn({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Path d="M36 6L70 14L62 42L30 34Z" fill={T.parchment} stroke={T.ink} strokeWidth={2.5} /><Path d="M42 16L60 20M40 24L54 28" stroke={T.blood} strokeWidth={3} />
      <Path d="M14 40H86L78 94H22Z" fill="#6B3E20" stroke={T.gold} strokeWidth={4} /><Path d="M28 40H72" stroke={T.ink} strokeWidth={7} strokeLinecap="round" /><Path d="M50 56L56 68L69 70L59 78L62 90L50 84L38 90L41 78L31 70L44 68Z" fill={T.gold} />
    </Svg>
  );
}

// --- Dépouillement -----------------------------------------------------------------------------------------
export function CountScreen({ state, dispatch, onQuit, onRules }: PlayProps) {
  const { counts } = tally(state.votes);
  const rows = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const { leaders } = state;
  const tie = leaders.length > 1;
  const again = tie && !state.runoff;
  return (
    <Page
      scene={<Valley light={1} dim={0.35} />}
      crest={<Crest title={S.countTitle} sub={state.runoff ? S.runoff : undefined} onQuit={onQuit} onRules={onRules} />}
      foot={<Ribbon label={again ? S.secondVote : leaders.length === 1 ? (state.options.showRoles ? S.seeCard : S.next) : S.next} icon="forward" onPress={() => dispatch({ t: 'suite' })} testID="continue" />}
    >
      <Animated.View entering={ZoomIn.duration(320)}><Title>{leaders.length === 1 ? S.countOne(nameOf(state, leaders[0]!)) : tie ? S.countTie : S.countNone}</Title></Animated.View>
      <View style={styles.fates}>{leaders.map((id) => <Token key={id} player={playerOf(state, id)} size={leaders.length > 2 ? 74 : 104} on />)}</View>
      {tie ? <Tale style={styles.onDay}>{again ? S.countTieText : S.voteNoneText}</Tale> : null}
      {rows.length ? (
        <Arch style={{ alignSelf: 'stretch', gap: 6 }}>
          {rows.map(([id, votes], i) => (
            <Animated.View key={id} entering={FadeInDown.delay(150 + i * 110).duration(260)} style={styles.row}>
              <Avatar avatar={playerOf(state, id).avatar} color={playerOf(state, id).color} size={34} />
              <Txt numberOfLines={1} style={styles.rowName}>{nameOf(state, id)}</Txt>
              <View style={styles.seals}>{Array.from({ length: votes }, (_, k) => <Svg key={k} width={18} height={18} viewBox="0 0 20 20"><Path d="M10 1L13 3L17 3L17 7L19 10L17 13L17 17L13 17L10 19L7 17L3 17L3 13L1 10L3 7L3 3L7 3Z" fill="#D13A52" /><Circle cx={10} cy={10} r={4.4} fill="#8B1428" /></Svg>)}</View>
              <Txt style={styles.rowCount}>{votes}</Txt>
            </Animated.View>
          ))}
        </Arch>
      ) : null}
    </Page>
  );
}

// --- Fin -----------------------------------------------------------------------------------------------------
export function EndScreen({ state, onReplay, onSetup, onQuit, onRules }: PlayProps & { onReplay: () => void; onSetup: () => void }) {
  const { width, height } = useWindowDimensions();
  const winner = state.winner!;
  const day = winner === 'village' || winner === 'amoureux';
  const card = Math.min(86, (Math.min(width, 560) - 36 - 24) / 4);
  const wins = (s: State, id: string) => winner === 'amoureux' ? s.lovers!.includes(id) : winner === 'village' ? !isWolf(s, id) : winner === 'loups' ? isWolf(s, id) : false;
  const order = [...state.players].sort((a, b) => Number(wins(state, b.id)) - Number(wins(state, a.id)));
  return (
    <Page
      align="flex-start"
      scene={<><Valley light={day ? 1 : 0} night={4} dim={0.42} />{winner === 'loups' ? <View style={{ position: 'absolute', right: -20, top: height * 0.1, opacity: 0.95 }}><HowlingWolf width={width * 0.62} color="#050817" /></View> : null}</>}
      crest={<Crest title={S.name} onQuit={onQuit} onRules={onRules} />}
      foot={
        <>
          <Ribbon label={S.replay} icon="replay" onPress={onReplay} testID="replay" />
          <Ribbon small tone="nuit" label={S.change} onPress={onSetup} testID="change" />
        </>
      }
    >
      <Animated.View entering={ZoomIn.duration(420)} style={{ alignItems: 'center', gap: 6, marginTop: height * 0.05, marginBottom: 6 }}>
        <Emblem winner={winner} />
        <Title testID="winner" style={{ fontSize: 46, lineHeight: 50 }}>{S.wins[winner]}</Title>
        <Tale style={styles.onDay}>{S.winTexts[winner]}</Tale>
      </Animated.View>
      <Arch style={{ alignSelf: 'stretch', paddingHorizontal: 12 }}>
        <Txt style={styles.section}>{S.everyone}</Txt>
        <View style={styles.cards}>
          {order.map((p, i) => (
            <Animated.View key={p.id} entering={FadeIn.delay(200 + i * 60)} style={{ width: card, alignItems: 'center' }}>
              <View style={{ opacity: wins(state, p.id) || winner === 'personne' ? 1 : 0.62 }}><RoleCard role={state.roles[p.id]!} width={card} /></View>
              <View style={{ marginTop: -16 }}><Token player={p} size={34} gone={state.dead.includes(p.id)} on={wins(state, p.id)} /></View>
              {state.lovers?.includes(p.id) ? <View style={{ position: 'absolute', top: 3, right: 1 }}><Heart size={22} full /></View> : null}
            </Animated.View>
          ))}
        </View>
      </Arch>
      <Arch tone="parchemin" style={{ alignSelf: 'stretch', alignItems: 'flex-start', gap: 4 }}>
        <Txt style={[styles.section, { color: T.ink, alignSelf: 'center' }]}>{S.story}</Txt>
        {state.log.map((l) => (
          <Txt key={l.id} style={styles.story}><Txt style={{ fontFamily: T.heavy, color: T.blood }}>{`${l.when === 'nuit' ? S.night(l.day) : S.day(l.day)} · `}</Txt>{S.causes[l.cause](nameOf(state, l.id))}</Txt>
        ))}
      </Arch>
    </Page>
  );
}
function Emblem({ winner }: { winner: NonNullable<State['winner']> }) {
  if (winner === 'amoureux') return <Heart size={86} full />;
  if (winner === 'personne') return <View style={{ opacity: 0.9 }}><Svg width={90} height={90} viewBox="0 0 100 100"><Path d="M16 92V40C16 14 38 6 50 6S84 14 84 40V92Z" fill="#7D869C" stroke="#C6CDDD" strokeWidth={4} /><Path d="M50 26V62M36 40H64" stroke="#2A3350" strokeWidth={7} strokeLinecap="round" /></Svg></View>;
  return <RoleCard role={winner === 'loups' ? 'loup' : 'villageois'} width={84} />;
}

const styles = StyleSheet.create({
  ground: { position: 'absolute', left: 0, bottom: 0, pointerEvents: 'none' },
  fill: { flex: 1, backgroundColor: T.night },
  title: { flex: 1, alignItems: 'center', paddingHorizontal: 20 },
  logo: { fontFamily: T.title, color: T.moon, textShadowColor: '#0A0F24', textShadowRadius: 16, textShadowOffset: { width: 0, height: 4 } },
  titleButtons: { alignSelf: 'stretch', gap: 9, maxWidth: 460, width: '100%', marginHorizontal: 'auto' },
  manage: { width: 62, height: 62, marginLeft: 6, borderRadius: 31, borderWidth: 2.5, borderStyle: 'dashed', borderColor: T.gold, backgroundColor: 'rgba(10,15,36,0.8)', alignItems: 'center', justifyContent: 'center' },
  sectionHead: { flexDirection: 'row', alignItems: 'center' },
  section: { fontFamily: T.title, fontSize: 30, lineHeight: 34, color: T.moon },
  lean: { fontFamily: T.bold, fontSize: 18, color: '#FFD9A0' },
  proposed: { fontFamily: T.bold, fontSize: 16, color: '#C9CFE0' },
  cards: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  mark: { position: 'absolute', top: -5, right: -5, minWidth: 27, height: 27, borderRadius: 14, borderWidth: 2, borderColor: T.night, alignItems: 'center', justifyContent: 'center' },
  count: { fontFamily: T.heavy, fontSize: 16, lineHeight: 20, color: T.ink },
  wolves: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wolfCount: { fontFamily: T.title, fontSize: 30, lineHeight: 36, color: T.moon, minWidth: 24, textAlign: 'center' },
  step: { width: 50, height: 50, borderRadius: 25, borderWidth: 2, borderColor: T.gold, backgroundColor: '#1A2450', alignItems: 'center', justifyContent: 'center' },
  voice: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  bigName: { fontFamily: T.title, color: T.moon, textShadowColor: T.deep, textShadowRadius: 10, textShadowOffset: { width: 0, height: 2 } },
  letter: { position: 'absolute', left: '7%', right: '7%', top: 0, backgroundColor: '#FFF6E2', borderWidth: 2, borderColor: '#B08A4A', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, gap: 3 },
  letterTitle: { fontFamily: T.title, fontSize: 28, lineHeight: 31, color: T.ink, textAlign: 'center' },
  letterText: { fontFamily: T.bold, fontSize: 17, lineHeight: 21, color: '#5B4330', textAlign: 'center' },
  fates: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 16 },
  time: { fontFamily: T.title, fontSize: 96, lineHeight: 100, color: '#FFF3D6', textAlign: 'center', textShadowColor: 'rgba(42,28,20,0.9)', textShadowRadius: 14, textShadowOffset: { width: 0, height: 3 } },
  square: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 2, rowGap: 6 },
  graves: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  grave: { width: 36, height: 42, paddingTop: 5, borderTopLeftRadius: 18, borderTopRightRadius: 18, backgroundColor: 'rgba(42,34,28,0.85)', borderWidth: 1.5, borderColor: '#A79A86', alignItems: 'center' },
  onDay: { fontFamily: T.bold, color: '#FFF6E2', textShadowColor: T.deep, textShadowRadius: 7 },
  row: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', gap: 9 },
  rowName: { fontFamily: T.heavy, fontSize: 18, color: T.moon, width: 96 },
  seals: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 2 },
  rowCount: { fontFamily: T.title, fontSize: 28, color: T.moon, width: 32, textAlign: 'right' },
  story: { fontFamily: T.bold, fontSize: 17, lineHeight: 23, color: T.ink },
});
