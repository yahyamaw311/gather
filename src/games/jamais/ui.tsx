import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Avatar } from '@/core/players/Avatar';
import type { Player } from '@/core/players/types';
import { Icon, type IconName } from '@/core/ui/icons';
import { Tap } from '@/core/ui/Tap';
import { fitFont, Txt } from '@/core/ui/Txt';
import { common } from '@/i18n/common';
import { useScreen } from '@/core/ui/useScreen';
import { Island, Pebble } from './art';
import { S } from './strings';
import { T } from './theme';

type Tone = 'mangue' | 'hibiscus' | 'jungle' | 'sable';
const TONES: Record<Tone, { bg: string; fg: string; edge: string }> = {
  mangue: { bg: T.mango, fg: T.ink, edge: '#C97A0C' },
  hibiscus: { bg: '#C41F4F', fg: '#fff', edge: '#860F33' },
  jungle: { bg: T.jungle, fg: '#fff', edge: '#053E2E' },
  sable: { bg: T.sand, fg: T.ink, edge: '#D6AE68' },
};

/** Titan One n'a pas d'espace insécable : Android dessinait la ponctuation qui suit dans une autre police. */
const plain = (text: string) => text.replace(/\u00a0/g, ' ');

/** Panneau en forme de galet : mesure son contenu, puis dessine le galet derrière. */
export function Stone({ children, color = T.sand, edge = '#D6AE68', style }: { children: ReactNode; color?: string; edge?: string; style?: StyleProp<ViewStyle> }) {
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  return (
    <View style={[{ zIndex: 0, paddingHorizontal: 24, paddingVertical: 20 }, style]} onLayout={(e) => { const { width, height } = e.nativeEvent.layout; if (!box || Math.abs(box.w - width) > 1 || Math.abs(box.h - height) > 1) setBox({ w: width, h: height }); }}>
      {box ? <View style={{ ...StyleSheet.absoluteFill, zIndex: -1, pointerEvents: 'none' }}><Pebble width={box.w} height={box.h} color={color} edge={edge} /></View> : null}
      {children}
    </View>
  );
}

/** Bouton galet : un bord plus gonflé que l'autre, jamais un rectangle. */
export function Rock({ label, onPress, icon, disabled, tone = 'mangue', small, style, sound, testID }: { label: string; onPress: () => void; icon?: IconName; disabled?: boolean; tone?: Tone; small?: boolean; style?: StyleProp<ViewStyle>; sound?: string | null; testID?: string }) {
  const { width } = useScreen();
  const c = TONES[tone];
  const size = small ? 18 : fitFont(label.replace(/ /g, '_'), { width: Math.min(width, 540) - (icon ? 120 : 84), max: 26, min: 16, ratio: 0.6 });
  return (
    <Tap onPress={onPress} disabled={disabled} label={label} sound={sound} sink={4} style={[styles.rock, small ? styles.rockSmall : styles.rockBig, { backgroundColor: c.bg, boxShadow: `0px 6px 0px ${c.edge}` }, disabled && { opacity: 0.42 }, style]} testID={testID}>
      {icon ? <Icon name={icon} size={small ? 21 : 27} color={c.fg} weight={3.6} /> : null}
      <Txt numberOfLines={1} style={{ fontFamily: small ? T.text : T.title, fontSize: size, lineHeight: size * 1.3, color: c.fg }}>{plain(label)}</Txt>
    </Tap>
  );
}

export function Page({ title, sub, children, foot, onQuit, onRules, center, scroll = true, side }: { title: string; sub?: string; children: ReactNode; foot?: ReactNode; onQuit: () => void; onRules?: () => void; center?: boolean; scroll?: boolean; side?: ReactNode }) {
  const { width, height } = useScreen();
  const insets = useSafeAreaInsets();
  const body = [styles.content, center && { justifyContent: 'center' as const }];
  return (
    <View style={{ flex: 1, zIndex: 0, backgroundColor: T.lagoon }}>
      <Island width={width} height={height} />
      <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
        <Tap onPress={onQuit} label={common.back} style={styles.round} testID="quit"><Icon name="back" size={25} color={T.ink} weight={3.6} /></Tap>
        <View style={styles.sign}>
          <Txt accessibilityRole="header" numberOfLines={1} style={{ fontFamily: T.title, color: T.sand, lineHeight: 29, fontSize: fitFont(title.replace(/ /g, '_'), { width: Math.min(width, 560) - 180, max: 24, min: 15, ratio: 0.62 }) }}>{plain(title)}</Txt>
          {sub ? <Txt numberOfLines={1} style={{ fontFamily: T.text, color: '#D8FFF2', fontSize: 15, lineHeight: 19 }}>{sub}</Txt> : null}
          <Svg width={34} height={26} viewBox="0 0 34 26" style={{ position: 'absolute', right: -8, top: -9 }}><Path d="M17 13Q6 2 12 -1T17 10Q24 -4 28 3T20 12Q36 12 32 19T19 15Q22 28 14 26T15 15Q2 22 2 14T17 13" fill={T.hibiscus} /><Path d="M17 13l3 1" stroke={T.mango} strokeWidth={6} strokeLinecap="round" /></Svg>
        </View>
        {side ?? (onRules ? <Tap onPress={onRules} label={S.rules} style={styles.round} testID="rules"><Icon name="help" size={25} color={T.ink} weight={3.6} /></Tap> : <View style={{ width: 50 }} />)}
      </View>
      {scroll ? <ScrollView style={{ flex: 1 }} contentContainerStyle={body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{children}</ScrollView> : <View style={[...body, { flex: 1 }]}>{children}</View>}
      {foot ? <View style={[styles.foot, { paddingBottom: insets.bottom + 18 }]}>{foot}</View> : <View style={{ height: insets.bottom + 10 }} />}
    </View>
  );
}
export function P({ children, style, center }: { children: ReactNode; style?: StyleProp<TextStyle>; center?: boolean }) {
  return <Txt style={[styles.p, center && { textAlign: 'center' }, style]}>{children}</Txt>;
}
export function H({ children, size = 27, color = T.ink, style, testID }: { children: ReactNode; size?: number; color?: string; style?: StyleProp<TextStyle>; testID?: string }) {
  return <Txt accessibilityRole="header" testID={testID} style={[{ fontFamily: T.title, fontSize: size, lineHeight: size * 1.24, color, textAlign: 'center' }, style]}>{typeof children === 'string' ? plain(children) : children}</Txt>;
}
/** Portrait dans un galet incliné. */
export function Face({ player, size, ring = T.sand }: { player: Player; size: number; ring?: string }) {
  return <View style={{ width: size, height: size, borderTopLeftRadius: size * 0.52, borderTopRightRadius: size * 0.4, borderBottomRightRadius: size * 0.54, borderBottomLeftRadius: size * 0.42, borderWidth: Math.max(3, size * 0.055), borderColor: ring, backgroundColor: player.color, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}><Avatar avatar={player.avatar} color={player.color} size={size * 0.84} shape="bare" /></View>;
}
export function Choose<V extends string | number>({ label, value, options, onChange }: { label: string; value: V; options: readonly { value: V; label: string }[]; onChange: (v: V) => void }) {
  return (
    <View style={{ gap: 6 }}>
      <Txt style={{ fontFamily: T.text, fontSize: 18, color: T.ink }}>{label}</Txt>
      <View style={{ flexDirection: 'row', gap: 9 }} accessibilityRole="radiogroup">
        {options.map((o, i) => {
          const on = o.value === value;
          return <Tap key={String(o.value)} onPress={() => onChange(o.value)} role="radio" checked={on} selected={on} label={`${label} : ${o.label}`} hapticKind="select" style={[styles.pick, i % 2 ? styles.pickB : styles.pickA, on && { backgroundColor: T.jungle }]} testID={`pick-${o.value}`}><Txt numberOfLines={1} style={{ fontFamily: T.text, fontSize: 18, color: on ? '#fff' : T.ink }}>{o.label}</Txt></Tap>;
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rock: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 18 },
  rockBig: { minHeight: 64, borderTopLeftRadius: 34, borderTopRightRadius: 28, borderBottomRightRadius: 38, borderBottomLeftRadius: 30 },
  rockSmall: { minHeight: 50, borderTopLeftRadius: 24, borderTopRightRadius: 29, borderBottomRightRadius: 23, borderBottomLeftRadius: 28 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 10 },
  round: { width: 50, height: 50, borderTopLeftRadius: 27, borderTopRightRadius: 22, borderBottomRightRadius: 28, borderBottomLeftRadius: 24, backgroundColor: T.sand, alignItems: 'center', justifyContent: 'center' },
  sign: { flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center', backgroundColor: T.jungle, borderTopLeftRadius: 25, borderTopRightRadius: 30, borderBottomRightRadius: 24, borderBottomLeftRadius: 31, paddingHorizontal: 10, paddingVertical: 4 },
  content: { flexGrow: 1, paddingHorizontal: 18, paddingTop: 14, paddingBottom: 16, gap: 15, width: '100%', maxWidth: 540, alignSelf: 'center' },
  foot: { paddingHorizontal: 18, paddingTop: 6, gap: 13, width: '100%', maxWidth: 540, alignSelf: 'center' },
  p: { fontFamily: T.text, fontSize: 18, lineHeight: 23, color: T.ink },
  pick: { flex: 1, minHeight: 49, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  pickA: { borderTopLeftRadius: 26, borderTopRightRadius: 20, borderBottomRightRadius: 27, borderBottomLeftRadius: 22 },
  pickB: { borderTopLeftRadius: 21, borderTopRightRadius: 27, borderBottomRightRadius: 20, borderBottomLeftRadius: 26 },
});
