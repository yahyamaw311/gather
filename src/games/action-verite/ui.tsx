import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/core/players/Avatar';
import type { Player } from '@/core/players/types';
import { Icon, type IconName } from '@/core/ui/icons';
import { Tap } from '@/core/ui/Tap';
import { fitFont, Txt } from '@/core/ui/Txt';
import { common } from '@/i18n/common';
import { useScreen } from '@/core/ui/useScreen';
import { Rooftop } from './art';
import { S } from './strings';
import { T } from './theme';

/** L'espace insécable de Shrikhand est trois fois trop large : les titres prennent une espace ordinaire. */
export const tight = (text: string): string => text.replace(/\u00a0/g, ' ');

type Tone = 'or' | 'rose' | 'nuit';
const TONES: Record<Tone, { bg: string; fg: string; edge: string }> = {
  or: { bg: T.gold, fg: T.ink, edge: '#C77A12' },
  rose: { bg: '#D81E47', fg: '#fff', edge: '#8E0F2D' },
  nuit: { bg: 'rgba(51,9,29,0.86)', fg: T.cream, edge: 'rgba(20,2,10,0.9)' },
};
/** Bouton galet, tout en rondeur. */
export function Pill({ label, onPress, icon, disabled, tone = 'or', small, style, sound, testID }: { label: string; onPress: () => void; icon?: IconName; disabled?: boolean; tone?: Tone; small?: boolean; style?: StyleProp<ViewStyle>; sound?: string | null; testID?: string }) {
  const { width } = useScreen();
  const c = TONES[tone];
  const size = small ? 17 : fitFont(label.replace(/ /g, '_'), { width: Math.min(width, 540) - (icon ? 116 : 80), max: 25, min: 16, ratio: 0.62 });
  return (
    <Tap onPress={onPress} disabled={disabled} label={label} sound={sound} sink={4} style={[styles.pill, { backgroundColor: c.bg, minHeight: small ? 50 : 64, boxShadow: `0px 5px 0px ${c.edge}` }, disabled && { opacity: 0.42 }, style]} testID={testID}>
      {icon ? <Icon name={icon} size={small ? 20 : 26} color={c.fg} weight={3.2} /> : null}
      <Txt numberOfLines={1} style={small ? { fontFamily: T.text, fontSize: size, color: c.fg } : { fontFamily: T.title, fontSize: size, lineHeight: size * 1.35, color: c.fg, paddingHorizontal: 3 }}>{small ? label : tight(label)}</Txt>
    </Tap>
  );
}

export function Page({ title, sub, children, foot, onQuit, onRules, p = 0, center, scroll = true, extra }: { title: string; sub?: string; children: ReactNode; foot?: ReactNode; onQuit: () => void; onRules?: () => void; p?: number; center?: boolean; scroll?: boolean; extra?: ReactNode }) {
  const { width, height } = useScreen();
  const insets = useSafeAreaInsets();
  const body = [styles.content, center && { justifyContent: 'center' as const }];
  return (
    <View style={{ flex: 1, zIndex: 0, backgroundColor: T.night }}>
      <Rooftop width={width} height={height} p={p} top={insets.top + 64} />
      <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
        <Tap onPress={onQuit} label={common.back} style={styles.round} testID="quit"><Icon name="back" size={24} color={T.ink} weight={3.2} /></Tap>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Txt accessibilityRole="header" numberOfLines={1} style={[styles.shade, { fontFamily: T.title, color: '#fff', lineHeight: 36, paddingHorizontal: 4, fontSize: fitFont(title.replace(/ /g, '_'), { width: Math.min(width, 560) - 140, max: 28, min: 16, ratio: 0.7 }) }]}>{tight(title)}</Txt>
          {sub ? <Txt numberOfLines={1} style={[styles.shade, { fontFamily: T.text, color: '#fff', fontSize: 15, lineHeight: 18 }]}>{sub}</Txt> : null}
        </View>
        {onRules ? <Tap onPress={onRules} label={S.rules} style={styles.round} testID="rules"><Icon name="help" size={24} color={T.ink} weight={3.2} /></Tap> : <View style={{ width: 50 }} />}
      </View>
      {scroll ? <ScrollView style={{ flex: 1 }} contentContainerStyle={body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{children}</ScrollView> : <View style={[...body, { flex: 1 }]}>{children}</View>}
      {foot ? <View style={[styles.foot, { paddingBottom: insets.bottom + 18 }]}>{foot}</View> : <View style={{ height: insets.bottom + 10 }} />}
      {extra}
    </View>
  );
}

/** Nappe : panneau clair aux grands arrondis. */
export function Sheet({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.sheet, style]}>{children}</View>;
}
export function P({ children, style, center }: { children: ReactNode; style?: StyleProp<TextStyle>; center?: boolean }) {
  return <Txt style={[styles.p, center && { textAlign: 'center' }, style]}>{children}</Txt>;
}
export function H({ children, size = 28, color = T.ink, style, testID }: { children: ReactNode; size?: number; color?: string; style?: StyleProp<TextStyle>; testID?: string }) {
  return <Txt accessibilityRole="header" testID={testID} style={[{ fontFamily: T.title, fontSize: size, lineHeight: size * 1.32, color, textAlign: 'center', paddingHorizontal: 4 }, style]}>{typeof children === 'string' ? tight(children) : children}</Txt>;
}
export function Face({ player, size, ring = T.cream }: { player: Player; size: number; ring?: string }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: Math.max(3, size * 0.05), borderColor: ring, backgroundColor: player.color, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}><Avatar avatar={player.avatar} color={player.color} size={size * 0.86} shape="bare" /></View>;
}
export function Pick<V extends string | number>({ label, value, options, onChange }: { label: string; value: V; options: readonly { value: V; label: string }[]; onChange: (v: V) => void }) {
  return (
    <View style={{ gap: 6 }}>
      <Txt style={{ fontFamily: T.text, fontSize: 17, color: T.ink }}>{label}</Txt>
      <View style={{ flexDirection: 'row', gap: 8 }} accessibilityRole="radiogroup">
        {options.map((o) => {
          const on = o.value === value;
          return <Tap key={String(o.value)} onPress={() => onChange(o.value)} role="radio" checked={on} selected={on} label={`${label} : ${o.label}`} hapticKind="select" style={[styles.pick, on && { backgroundColor: '#D81E47' }]} testID={`pick-${o.value}`}><Txt numberOfLines={1} style={{ fontFamily: T.text, fontSize: 17, color: on ? '#fff' : T.ink }}>{o.label}</Txt></Tap>;
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { borderRadius: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 18 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, minHeight: 62, gap: 8 },
  round: { width: 50, height: 50, borderRadius: 25, backgroundColor: T.cream, alignItems: 'center', justifyContent: 'center' },
  shade: { textShadowColor: 'rgba(51,9,29,0.75)', textShadowRadius: 7, textShadowOffset: { width: 0, height: 2 } },
  content: { flexGrow: 1, paddingHorizontal: 18, paddingTop: 12, paddingBottom: 14, gap: 14, width: '100%', maxWidth: 540, alignSelf: 'center' },
  foot: { paddingHorizontal: 18, paddingTop: 6, gap: 13, width: '100%', maxWidth: 540, alignSelf: 'center' },
  sheet: { backgroundColor: T.cream, borderRadius: 34, padding: 17, gap: 13 },
  p: { fontFamily: T.text, fontSize: 17, lineHeight: 23, color: T.ink },
  pick: { flex: 1, minHeight: 48, borderRadius: 26, backgroundColor: '#FFD9AE', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
});
