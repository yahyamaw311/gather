import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { Avatar } from '@/core/players/Avatar';
import type { Player } from '@/core/players/types';
import { Icon, type IconName } from '@/core/ui/icons';
import { useEnter } from '@/core/ui/motion';
import { Tap } from '@/core/ui/Tap';
import { fitFont, Txt } from '@/core/ui/Txt';
import { common } from '@/i18n/common';
import { useScreen } from '@/core/ui/useScreen';
import { Chart } from './art';
import { placeOf } from './content/places';
import { Scene } from './scenes';
import { S } from './strings';
import { T } from './theme';

/** Bouton en carte d'embarquement : talon détachable à droite, perforations. */
export function Pass({ label, onPress, icon = 'forward', disabled, tone = 'corail', small, style, sound, testID }: {
  label: string; onPress: () => void; icon?: IconName; disabled?: boolean; tone?: 'corail' | 'marine' | 'papier'; small?: boolean; style?: StyleProp<ViewStyle>; sound?: string; testID?: string;
}) {
  const bg = tone === 'corail' ? '#C94722' : tone === 'marine' ? T.navy : T.paper;
  const fg = tone === 'papier' || disabled ? T.navy : '#FFFFFF';
  const { width } = useScreen();
  const stub = small ? 44 : 58;
  const size = fitFont(label.replace(/ /g, '_'), { width: Math.min(width, 560) - 60 - stub, max: small ? 20 : 25, min: 15, ratio: 0.56 });
  return (
    <Tap onPress={onPress} disabled={disabled} label={label} sound={sound} sink={3} style={[styles.pass, { backgroundColor: bg, minHeight: small ? 50 : 60 }, tone === 'papier' && { borderColor: T.navy, borderWidth: 2 }, disabled && { backgroundColor: '#E6BFAE' }, style]} testID={testID}>
      <View style={{ flex: 1, alignItems: 'center', paddingHorizontal: 8 }}><Txt numberOfLines={1} style={{ fontFamily: T.title, fontSize: size, color: fg, paddingTop: size * 0.18 }}>{label}</Txt></View>
      <View style={[styles.perfo, { borderColor: fg }]} />
      <View style={{ width: stub, alignItems: 'center' }}><Icon name={icon} size={small ? 20 : 24} color={fg} weight={2.8} /></View>
    </Tap>
  );
}

export function Page({ title, sub, children, foot, onQuit, onRules, center }: { title: string; sub?: string; children: ReactNode; foot?: ReactNode; onQuit: () => void; onRules?: () => void; center?: boolean }) {
  const insets = useSafeAreaInsets();
  const { width } = useScreen();
  return (
    <View style={styles.page}>
      <Chart />
      <View style={[styles.top, { paddingTop: insets.top + 6 }]}>
        <Tap onPress={onQuit} label={common.back} style={styles.round} testID="quit"><Icon name="back" size={24} color={T.navy} /></Tap>
        <View style={styles.banner}>
          <Txt accessibilityRole="header" numberOfLines={1} style={[styles.title, { fontSize: fitFont(title.replace(/ /g, '_'), { width: Math.min(width, 580) - 164, max: 23, min: 11, ratio: 0.76 }) }]}>{title.toUpperCase()}</Txt>
          {sub ? <Txt numberOfLines={1} style={[styles.sub, { fontSize: fitFont(sub.replace(/ /g, '_'), { width: Math.min(width, 580) - 158, max: 13, min: 11, ratio: 0.63 }) }]}>{sub}</Txt> : null}
        </View>
        {onRules ? <Tap onPress={onRules} label={S.rules} style={styles.round} testID="rules"><Icon name="help" size={24} color={T.navy} /></Tap> : <View style={{ width: 50 }} />}
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={[styles.content, center && { justifyContent: 'center' }]} showsVerticalScrollIndicator={false}>{children}</ScrollView>
      {foot ? <View style={[styles.foot, { paddingBottom: insets.bottom + 14 }]}>{foot}</View> : <View style={{ height: insets.bottom + 10 }} />}
    </View>
  );
}

/** Feuille de papier posée sur la carte. */
export function Sheet({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.sheet, style]}>{children}</View>;
}
export function P({ children, style, center, testID }: { children: ReactNode; style?: StyleProp<TextStyle>; center?: boolean; testID?: string }) {
  return <Txt testID={testID} style={[styles.p, center && { textAlign: 'center' }, style]}>{children}</Txt>;
}
export function H1({ children, style, testID }: { children: ReactNode; style?: StyleProp<TextStyle>; testID?: string }) {
  return <Txt testID={testID} accessibilityRole="header" style={[styles.h1, style]}>{children}</Txt>;
}

/** Timbre-poste dentelé à l'effigie d'une personne. */
export function PostStamp({ player, size, on = false, off = false }: { player: Player; size: number; on?: boolean; off?: boolean }) {
  const h = size * 1.24;
  const teeth: ReactNode[] = [];
  const r = size * 0.045;
  for (let i = 0; i <= 8; i++) teeth.push(<Circle key={`h${i}`} cx={(i * size) / 8} cy={0} r={r} fill={T.sea} />, <Circle key={`b${i}`} cx={(i * size) / 8} cy={h} r={r} fill={T.sea} />);
  for (let i = 1; i < 10; i++) teeth.push(<Circle key={`g${i}`} cx={0} cy={(i * h) / 10} r={r} fill={T.sea} />, <Circle key={`d${i}`} cx={size} cy={(i * h) / 10} r={r} fill={T.sea} />);
  return (
    <View style={{ width: size, height: h, opacity: off ? 0.45 : 1, transform: [{ scale: on ? 1.05 : 1 }] }}>
      <View style={{ ...StyleSheet.absoluteFill, backgroundColor: on ? '#C94722' : T.paper }} />
      <View style={{ position: 'absolute', left: size * 0.09, right: size * 0.09, top: size * 0.09, height: size * 0.82, backgroundColor: player.color, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}><Avatar avatar={player.avatar} color={player.color} size={size * 0.8} shape="bare" /></View>
      <View style={{ position: 'absolute', left: 2, right: 2, top: size * 0.91, bottom: size * 0.05, alignItems: 'center', justifyContent: 'center' }}><Txt numberOfLines={1} maxFontSizeMultiplier={1.1} style={{ fontFamily: T.title, color: on ? '#FFFFFF' : T.navy, paddingTop: size * 0.03, includeFontPadding: false, lineHeight: size * 0.25, fontSize: fitFont(player.name, { width: size * 0.84, max: size * 0.22, min: 9, ratio: 0.58 }) }}>{player.name}</Txt></View>
      <Svg width={size} height={h} style={StyleSheet.absoluteFill}>{teeth}</Svg>
      {on ? <View style={styles.tick}><Icon name="check" size={16} color="#FFFFFF" weight={3.4} /></View> : null}
    </View>
  );
}

/** Coup de tampon rond des douanes. */
export function RoundStamp({ text, size = 170, tone = T.coralDark, delay = 100 }: { text: string; size?: number; tone?: string; delay?: number }) {
  const t = useEnter(260, delay);
  const style = useAnimatedStyle(() => ({ opacity: t.value < 0.02 ? 0 : 0.3 + t.value * 0.65, transform: [{ rotate: '-14deg' }, { scale: 2 - t.value }] }));
  return (
    <Animated.View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}><Circle cx={50} cy={50} r={46} fill="rgba(255,248,230,0.86)" stroke={tone} strokeWidth={4} /><Circle cx={50} cy={50} r={38} fill="none" stroke={tone} strokeWidth={1.8} strokeDasharray="3 2.4" /><Path d="M8 38H92M8 62H92" stroke={tone} strokeWidth={2.4} /><Path d="M50 14l3 7h7l-6 5 2 7-6-4-6 4 2-7-6-5h7zM40 74h20M44 80h12" fill={tone} stroke={tone} strokeWidth={2} /></Svg>
      <Txt numberOfLines={1} maxFontSizeMultiplier={1} style={{ fontFamily: T.title, color: tone, paddingTop: 4, fontSize: fitFont(text.replace(/ /g, '_'), { width: size * 0.8, max: size * 0.2, min: 11, ratio: 0.64 }) }}>{text.toUpperCase()}</Txt>
    </Animated.View>
  );
}

/** Rangée de choix en onglets de bagage. */
export function Tags<V extends string | number | boolean>({ label, help, value, options, onChange }: { label: string; help?: string; value: V; options: readonly { value: V; label: string }[]; onChange: (v: V) => void }) {
  return (
    <View style={{ gap: 7 }}>
      <Txt style={styles.field}>{label}</Txt>
      <View style={{ flexDirection: 'row', gap: 8 }} accessibilityRole="radiogroup">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Tap key={String(o.value)} onPress={() => onChange(o.value)} role="radio" checked={on} selected={on} label={`${label} : ${o.label}`} hapticKind="select" style={[styles.tag, on && { backgroundColor: T.navy }]}>
              <View style={[styles.hole, on && { backgroundColor: T.sand }]} />
              <Txt numberOfLines={1} style={[styles.tagText, on && { color: '#FFFFFF' }]}>{o.label}</Txt>
            </Tap>
          );
        })}
      </View>
      {help ? <P style={{ fontSize: 16, lineHeight: 20, color: T.soft }}>{help}</P> : null}
    </View>
  );
}

/** Tableau des destinations possibles, en vignettes ; sélectionnable pour l'espion. */
export function Destinations({ board, selected, onPick }: { board: readonly string[]; selected?: string | null; onPick?: (id: string) => void }) {
  const { width } = useScreen();
  const w = Math.floor((Math.min(width, 580) - 32 - 10) / 2);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {board.map((id) => {
        const place = placeOf(id);
        const on = selected === id;
        const body = (
          <View style={[styles.dest, { width: w }, on && { backgroundColor: '#C94722', borderColor: '#C94722' }]}>
            <Scene family={place.family} width={46} height={46} radius={6} />
            <Txt numberOfLines={2} maxFontSizeMultiplier={1.15} style={[styles.destText, { fontSize: fitFont(place.name, { width: w - 72, max: 18, min: 13, ratio: 0.54, lines: 2 }) }, on && { color: '#FFFFFF' }]}>{place.name}</Txt>
          </View>
        );
        return onPick ? <Tap key={id} onPress={() => onPick(id)} role="radio" checked={on} selected={on} label={place.name} hapticKind="select" testID={`lieu-${id}`}>{body}</Tap> : <View key={id}>{body}</View>;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, zIndex: 0, backgroundColor: T.sea },
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8, paddingBottom: 6 },
  round: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', backgroundColor: T.paper, borderWidth: 3, borderColor: T.navy },
  banner: { flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center', backgroundColor: T.navy, borderRadius: 25, paddingHorizontal: 10, paddingBottom: 2 },
  title: { fontFamily: T.title, color: T.paper, letterSpacing: 1, lineHeight: 28, paddingTop: 3 },
  sub: { fontFamily: T.mono, fontSize: 12.5, lineHeight: 15, color: T.sand },
  content: { flexGrow: 1, paddingHorizontal: 16, paddingVertical: 12, gap: 14, width: '100%', maxWidth: 580, alignSelf: 'center' },
  foot: { paddingHorizontal: 16, paddingTop: 10, gap: 9, width: '100%', maxWidth: 580, alignSelf: 'center' },
  pass: { borderRadius: 12, flexDirection: 'row', alignItems: 'center', boxShadow: '0px 4px 0px rgba(13,35,56,0.35)' },
  perfo: { alignSelf: 'stretch', width: 0, borderLeftWidth: 2.4, borderStyle: 'dashed', marginVertical: 6, opacity: 0.75 },
  sheet: { backgroundColor: T.paper, borderRadius: 14, padding: 16, gap: 10, borderWidth: 2, borderColor: '#E2CD9C', boxShadow: '0px 6px 16px rgba(13,35,56,0.22)' },
  p: { fontFamily: T.text, fontSize: 19, lineHeight: 24, color: T.ink },
  h1: { fontFamily: T.title, fontSize: 32, lineHeight: 36, color: T.navy, textAlign: 'center' },
  tick: { position: 'absolute', right: -6, top: -6, width: 26, height: 26, borderRadius: 13, backgroundColor: T.navy, alignItems: 'center', justifyContent: 'center' },
  field: { fontFamily: T.title, fontSize: 21, color: T.navy },
  tag: { flex: 1, minHeight: 50, borderRadius: 8, borderTopLeftRadius: 20, borderBottomLeftRadius: 20, backgroundColor: T.paper, borderWidth: 2, borderColor: T.navy, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, gap: 6 },
  hole: { width: 11, height: 11, borderRadius: 6, backgroundColor: T.sea, borderWidth: 1.6, borderColor: T.navy },
  tagText: { flex: 1, textAlign: 'center', fontFamily: T.title, fontSize: 18, color: T.navy, paddingTop: 4 },
  dest: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 5, backgroundColor: T.paper, borderRadius: 10, borderWidth: 2, borderColor: T.navy },
  destText: { flex: 1, fontFamily: T.title, color: T.navy, paddingTop: 3 },
});
