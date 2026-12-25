import { router, useIsFocused } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { audio } from '@/core/audio/engine';
import { haptic } from '@/core/haptics';
import { usePlayers } from '@/core/players/store';
import { pick } from '@/core/random';
import { useSettings } from '@/core/settings/store';
import { useLaunch } from '@/core/shell/launch';
import { Icon } from '@/core/ui/icons';
import { useReduced } from '@/core/ui/motion';
import { TapSoundContext } from '@/core/ui/sound-context';
import { Tap } from '@/core/ui/Tap';
import { Txt } from '@/core/ui/Txt';
import { GAMES } from '@/games/registry';
import type { Mood } from '@/games/types';
import { common } from '@/i18n/common';
import { useScreen } from '@/core/ui/useScreen';
import { matches, NO_FILTER, type HubFilter } from './filter';
import { CARD_RATIO, GameCard } from './GameCard';
import { hubSounds } from './sounds';
import { TableScene } from './TableScene';
import { H } from './theme';

const s = common.hub;
const MOODS: Mood[] = ['bluff', 'equipe', 'rire', 'frisson', 'confidences'];
const COUNTS = [2, 3, 4, 5, 6, 7, 8, 10, 12, 16];
const GAP = 14;
const SIDE = 16;

export function HubScreen() {
  const { width } = useScreen();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const reduced = useReduced();
  const players = usePlayers((st) => st.players);
  const favorites = useSettings((st) => st.favorites);
  const toggleFavorite = useSettings((st) => st.toggleFavorite);
  const { open } = useLaunch();
  const [filter, setFilter] = useState<HubFilter>(NO_FILTER);
  const [spot, setSpot] = useState<string | null>(null);
  const scroller = useRef<ScrollViewInstance>(null);
  const gridTop = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    if (!focused) return;
    audio.load(Object.values(hubSounds).filter((x) => x !== hubSounds.ambience), 2);
    audio.setAmbience(hubSounds.ambience, 0.32, 900);
    return () => audio.setAmbience(null, 0, 400);
  }, [focused]);
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  const play = useCallback((name = 'tap') => audio.play(hubSounds[name as keyof typeof hubSounds] ?? hubSounds.tap), []);

  const contentWidth = Math.min(width, 720);
  const cardWidth = Math.floor((contentWidth - SIDE * 2 - GAP) / 2);
  const visible = useMemo(() => GAMES.filter((g) => matches(g.manifest, filter, favorites)), [filter, favorites]);
  const sceneHeight = Math.min(250, Math.max(200, contentWidth * 0.56));

  /** Roulette : la lumière saute d'affiche en affiche, ralentit, puis ouvre le jeu choisi. */
  const drawGame = useCallback(() => {
    if (spot !== null) return;
    const n = players.length;
    const fitting = visible.filter((g) => n === 0 || (n >= g.manifest.players.min && n <= g.manifest.players.max));
    const pool = fitting.length > 0 ? fitting : visible;
    if (pool.length === 0) return;
    const winner = pick(Math.random, pool);
    const row = Math.floor(visible.indexOf(winner) / 2);
    const steps = reduced ? 1 : 12;
    let at = 0;
    for (let i = 0; i < steps; i++) {
      const last = i === steps - 1;
      const target = last ? winner : visible[(visible.indexOf(winner) + (steps - 1 - i) * 2 + (i % 2)) % visible.length]!;
      timers.current.push(
        setTimeout(() => {
          setSpot(target.manifest.id);
          audio.play(last ? hubSounds.reveal : hubSounds.tick);
          haptic(last ? 'success' : 'select');
          if (last) {
            scroller.current?.scrollTo({ y: Math.max(0, gridTop.current + row * (cardWidth * CARD_RATIO + GAP) - 160), animated: !reduced });
          }
        }, at),
      );
      at += 70 + i * i * 2.2;
    }
    timers.current.push(
      setTimeout(() => {
        setSpot(null);
        open(winner.manifest.id, null);
      }, at + 650),
    );
  }, [cardWidth, open, players.length, reduced, spot, visible]);

  const chip = (key: string, label: string, on: boolean, onPress: () => void, icon?: 'heart' | 'people') => (
    <Tap key={key} onPress={onPress} hapticKind="select" selected={on} label={label} style={[styles.chip, on && styles.chipOn]}>
      {icon ? <Icon name={icon} size={16} color={on ? H.paper : H.green} fill={icon === 'heart' && on ? H.paper : 'none'} /> : null}
      <Txt style={[styles.chipText, on && styles.chipTextOn]}>{label}</Txt>
    </Tap>
  );

  return (
    <TapSoundContext.Provider value={play}>
      <View style={styles.screen}>
        <ScrollView ref={scroller} contentContainerStyle={{ paddingBottom: insets.bottom + 28 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
            <View style={[styles.bar, { width: contentWidth }]}>
              <Logo />
              <Tap onPress={() => router.push('/reglages')} label={s.settings} style={styles.round} testID="open-settings">
                <Icon name="gear" size={26} color={H.paper} />
              </Tap>
            </View>
            <Tap
              onPress={() => router.push('/joueurs')}
              label={players.length ? s.seated(players.length) : s.invite}
              hint={players.length ? s.seatedSub : s.inviteSub}
              scaleTo={0.985}
              testID="open-players"
            >
              <TableScene players={players} width={contentWidth} height={sceneHeight} />
              <View style={styles.invite}>
                <Txt style={styles.inviteTitle}>{players.length ? s.seated(players.length) : s.invite}</Txt>
                <Txt style={styles.inviteSub}>{players.length ? s.seatedSub : s.inviteSub}</Txt>
              </View>
            </Tap>
          </View>
          <Scallops width={width} />

          <View style={[styles.body, { width: contentWidth }]}>
            <View style={styles.tools}>
              <View style={styles.search}>
                <Icon name="search" size={20} color={H.muted} />
                <TextInput
                  value={filter.query}
                  onChangeText={(query) => setFilter((f) => ({ ...f, query }))}
                  placeholder={s.search}
                  placeholderTextColor={H.muted}
                  style={styles.input}
                  accessibilityLabel={s.search}
                  returnKeyType="search"
                  maxFontSizeMultiplier={1.25}
                  testID="search"
                />
                {filter.query ? (
                  <Tap onPress={() => setFilter((f) => ({ ...f, query: '' }))} label={s.clearSearch} style={styles.clear}>
                    <Icon name="close" size={18} color={H.ink} />
                  </Tap>
                ) : null}
              </View>
              <Tap onPress={drawGame} label={s.random} hint={s.randomHint} sound={null} style={styles.random} testID="random">
                <Icon name="dice" size={28} color={H.paper} weight={2.4} />
              </Tap>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {chip('all', s.all, !filter.mood && !filter.favoritesOnly && filter.players === null, () => setFilter((f) => ({ ...NO_FILTER, query: f.query })))}
              {chip('fav', s.favorites, filter.favoritesOnly, () => setFilter((f) => ({ ...f, favoritesOnly: !f.favoritesOnly })), 'heart')}
              {MOODS.map((m) => chip(m, s.moods[m], filter.mood === m, () => setFilter((f) => ({ ...f, mood: f.mood === m ? null : m }))))}
            </ScrollView>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {players.length >= 2
                ? chip('us', s.forUs(players.length), filter.players === players.length, () =>
                    setFilter((f) => ({ ...f, players: f.players === players.length ? null : players.length })), 'people')
                : null}
              {COUNTS.filter((c) => c !== players.length).map((c) =>
                chip(`n${c}`, String(c), filter.players === c, () => setFilter((f) => ({ ...f, players: f.players === c ? null : c })), 'people'),
              )}
            </ScrollView>

            <View
              style={styles.grid}
              onLayout={(e) => {
                gridTop.current = e.nativeEvent.layout.y + sceneHeight + 120;
              }}
            >
              {visible.map((g, i) => (
                <GameCard
                  key={g.manifest.id}
                  game={g}
                  width={cardWidth}
                  index={i}
                  favorite={favorites.includes(g.manifest.id)}
                  highlighted={spot === g.manifest.id}
                  onOpen={open}
                  onFavorite={toggleFavorite}
                />
              ))}
            </View>
            {visible.length === 0 ? <Empty onReset={() => setFilter(NO_FILTER)} /> : null}
          </View>
        </ScrollView>
        <View style={[styles.statusStrip, { height: insets.top }]} />
      </View>
    </TapSoundContext.Provider>
  );
}

/** Logo : le « G » est une table, les pastilles sont les amis. */
function Logo() {
  return (
    <View style={styles.logo} accessible accessibilityRole="header" accessibilityLabel={s.title}>
      <Svg width={42} height={42} viewBox="0 0 44 44">
        <Circle cx={22} cy={22} r={12} fill="none" stroke={H.paper} strokeWidth={6} strokeDasharray="58 18" transform="rotate(8 22 22)" />
        <Path d="M22 22H33" stroke={H.paper} strokeWidth={6} strokeLinecap="round" />
        <Circle cx={22} cy={3.8} r={3.6} fill={H.tomato} />
        <Circle cx={6.500} cy={12} r={3.600} fill={H.mustard} />
        <Circle cx={4.600} cy={29} r={3.600} fill={H.sky} />
        <Circle cx={18} cy={40.200} r={3.600} fill={H.tomato} />
        <Circle cx={35} cy={36.500} r={3.600} fill={H.mustard} />
      </Svg>
      <Txt style={styles.logoText}>{s.title}</Txt>
    </View>
  );
}

/** Bord festonné de la nappe. */
function Scallops({ width }: { width: number }) {
  const n = Math.max(8, Math.round(width / 30));
  const w = width / n;
  let d = `M0 0H${width}`;
  for (let i = n; i > 0; i--) d += `A${w / 2} ${w / 2} 0 0 1 ${(i - 1) * w} 0`;
  return (
    <Svg width={width} height={w / 2 + 2}>
      <Path d={`${d}Z`} fill={H.green} />
    </Svg>
  );
}

function Empty({ onReset }: { onReset: () => void }) {
  return (
    <View style={styles.emptyBox}>
      <Svg width={150} height={92} viewBox="0 0 150 92">
        <Path d="M10 84H140" stroke={H.line} strokeWidth={6} strokeLinecap="round" />
        <Path d="M42 30h30v42H42Z" fill={H.sky} transform="rotate(-14 57 51)" />
        <Path d="M78 26h30v44H78Z" fill={H.tomato} transform="rotate(11 93 48)" />
        <Circle cx={57} cy={51} r={7} fill={H.paper} />
        <Path d="M93 40l8 9-8 9-8-9Z" fill={H.paper} />
      </Svg>
      <Txt style={styles.emptyTitle}>{s.emptyTitle}</Txt>
      <Txt style={styles.emptyText}>{s.emptyText}</Txt>
      <Tap onPress={onReset} style={styles.emptyButton}>
        <Txt style={styles.emptyButtonText}>{s.emptyReset}</Txt>
      </Tap>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: H.cream },
  top: { backgroundColor: H.green, alignItems: 'center' },
  /** Garde l'heure et la batterie lisibles quand la grille défile dessous. */
  statusStrip: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: H.green, pointerEvents: 'none' },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SIDE, marginBottom: 6 },
  logo: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  logoText: { fontFamily: H.title, fontSize: 34, color: H.paper, letterSpacing: -0.8 },
  round: { width: 50, height: 50, borderRadius: 25, backgroundColor: H.greenSoft, alignItems: 'center', justifyContent: 'center' },
  invite: { alignItems: 'center', paddingTop: 12, paddingBottom: 12, paddingHorizontal: 20 },
  inviteTitle: { fontFamily: H.heading, fontSize: 21, color: H.paper, textAlign: 'center' },
  inviteSub: { fontFamily: H.body, fontSize: 14.5, color: '#CFE3DB', textAlign: 'center', marginTop: 2 },
  body: { alignSelf: 'center', paddingTop: 10 },
  tools: { flexDirection: 'row', gap: 10, paddingHorizontal: SIDE, marginBottom: 12 },
  search: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: H.paper, borderRadius: 18,
    borderWidth: 2, borderColor: H.line, paddingLeft: 14, height: 54,
  },
  input: { flex: 1, height: 50, fontFamily: H.body, fontSize: 16.5, color: H.ink, paddingVertical: 0 },
  clear: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  random: {
    width: 62, height: 54, borderRadius: 18, backgroundColor: H.tomato, alignItems: 'center', justifyContent: 'center',
    borderBottomWidth: 5, borderBottomColor: H.tomatoDeep,
  },
  chips: { gap: 8, paddingHorizontal: SIDE, paddingBottom: 10 },
  chip: {
    minHeight: 48, minWidth: 48, paddingHorizontal: 15, borderRadius: 24, borderWidth: 2, borderColor: H.line, backgroundColor: H.paper,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
  },
  chipOn: { backgroundColor: H.green, borderColor: H.green },
  chipText: { fontFamily: H.bold, fontSize: 15, color: H.ink },
  chipTextOn: { color: H.paper },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, paddingHorizontal: SIDE, paddingTop: 6 },
  emptyBox: { alignItems: 'center', paddingVertical: 24, paddingHorizontal: 30, gap: 6 },
  emptyTitle: { fontFamily: H.heading, fontSize: 21, color: H.ink, marginTop: 8 },
  emptyText: { fontFamily: H.body, fontSize: 16, color: H.muted, textAlign: 'center' },
  emptyButton: { marginTop: 12, backgroundColor: H.green, paddingHorizontal: 22, minHeight: 50, borderRadius: 16, justifyContent: 'center' },
  emptyButtonText: { fontFamily: H.bold, fontSize: 16, color: H.paper },
});
