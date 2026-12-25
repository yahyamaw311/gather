import type { ReactNode } from 'react';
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
import { Halftone } from './art';
import { S } from './strings';
import { T } from './theme';

/** Bangers penche : sans marge, la dernière lettre serait rognée. */
const LEAN = 5;

/** Case de BD : contour noir épais, ombre portée décalée. */
export function Panel({ children, color = T.paper, tilt = 0, style }: { children: ReactNode; color?: string; tilt?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.panel, { backgroundColor: color, transform: [{ rotate: `${tilt}deg` }] }, style]}>{children}</View>;
}

export function Pow({ label, onPress, icon, disabled, color = T.yellow, fg = T.ink, small, style, sound, testID }: {
  label: string; onPress: () => void; icon?: IconName; disabled?: boolean; color?: string; fg?: string; small?: boolean; style?: StyleProp<ViewStyle>; sound?: string | null; testID?: string;
}) {
  const { width } = useScreen();
  const size = fitFont(label.replace(/ /g, '_'), { width: Math.min(width, 560) - (icon ? 110 : 70), max: small ? 24 : 33, min: 16, ratio: 0.5 });
  return (
    <Tap onPress={onPress} disabled={disabled} label={label} sound={sound} sink={5} style={[styles.pow, { backgroundColor: color, minHeight: small ? 50 : 62 }, disabled && { opacity: 0.4 }, style]} testID={testID}>
      {icon ? <Icon name={icon} size={small ? 21 : 27} color={fg} weight={3.6} /> : null}
      <Txt numberOfLines={1} style={{ fontFamily: T.title, fontSize: size, color: fg, letterSpacing: 1, paddingHorizontal: LEAN }}>{label}</Txt>
    </Tap>
  );
}

export function Page({ title, sub, children, foot, onQuit, onRules, back = '#8ADCFB', dot = '#4FC6F2', center }: { title: string; sub?: string; children: ReactNode; foot?: ReactNode; onQuit: () => void; onRules?: () => void; back?: string; dot?: string; center?: boolean }) {
  const { width, height } = useScreen();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, zIndex: 0, backgroundColor: back }}>
      <Halftone width={width} height={height} color={dot} back={back} />
      <View style={[styles.top, { paddingTop: insets.top + 6 }]}>
        <Tap onPress={onQuit} label={common.back} style={styles.square} testID="quit"><Icon name="back" size={25} color={T.ink} weight={3.6} /></Tap>
        <View style={styles.caption}>
          <Txt accessibilityRole="header" numberOfLines={1} style={[styles.captionText, { fontSize: fitFont(title.replace(/ /g, '_'), { width: Math.min(width, 580) - 170, max: 30, min: 16, ratio: 0.5 }) }]}>{title}</Txt>
          {sub ? <Txt numberOfLines={1} style={styles.sub}>{sub}</Txt> : null}
        </View>
        {onRules ? <Tap onPress={onRules} label={S.rules} style={styles.square} testID="rules"><Icon name="help" size={25} color={T.ink} weight={3.6} /></Tap> : <View style={{ width: 50 }} />}
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={[styles.content, center && { justifyContent: 'center' }]} showsVerticalScrollIndicator={false}>{children}</ScrollView>
      {foot ? <View style={[styles.foot, { paddingBottom: insets.bottom + 16 }]}>{foot}</View> : <View style={{ height: insets.bottom + 10 }} />}
    </View>
  );
}

export function P({ children, style, center }: { children: ReactNode; style?: StyleProp<TextStyle>; center?: boolean }) {
  return <Txt style={[styles.p, center && { textAlign: 'center' }, style]}>{children}</Txt>;
}
export function Shout({ children, size = 40, color = T.ink, style, testID }: { children: ReactNode; size?: number; color?: string; style?: StyleProp<TextStyle>; testID?: string }) {
  return <Txt accessibilityRole="header" testID={testID} style={[{ fontFamily: T.title, fontSize: size, lineHeight: size * 1.14, color, textAlign: 'center', letterSpacing: 1, paddingHorizontal: LEAN }, style]}>{children}</Txt>;
}

export function Face({ player, size }: { player: Player; size: number }) {
  return (
    <View style={{ width: size, height: size, borderWidth: Math.max(3, size * 0.05), borderColor: T.ink, borderRadius: size * 0.16, backgroundColor: player.color, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
      <Avatar avatar={player.avatar} color={player.color} size={size * 0.92} shape="bare" />
    </View>
  );
}

/** Bulle de dialogue avec sa pointe. */
export function Bubble({ children, side = 'gauche', style }: { children: ReactNode; side?: 'gauche' | 'droite' | 'bas'; style?: StyleProp<ViewStyle> }) {
  const tail = side === 'gauche' ? { left: -21, top: 14, transform: [{ rotate: '0deg' }] } : side === 'droite' ? { right: -21, top: 14, transform: [{ scaleX: -1 }] } : { left: 34, bottom: -23, transform: [{ rotate: '-90deg' }] };
  return (
    <View style={[styles.bubble, style]}>
      <View style={[{ position: 'absolute' }, tail]}><Svg width={26} height={26} viewBox="0 0 26 26"><Path d="M26 2L2 20L26 22" fill="#fff" stroke={T.ink} strokeWidth={4} strokeLinejoin="round" /></Svg></View>
      {children}
    </View>
  );
}

export function Chips<V extends number>({ label, value, options, onChange }: { label: string; value: V; options: readonly { value: V; label: string }[]; onChange: (v: V) => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Txt style={styles.field}>{label}</Txt>
      <View style={{ flexDirection: 'row', gap: 7 }} accessibilityRole="radiogroup">
        {options.map((o) => {
          const on = o.value === value;
          return <Tap key={o.value} onPress={() => onChange(o.value)} role="radio" checked={on} selected={on} label={`${label} : ${o.label}`} hapticKind="select" style={[styles.chip, on && { backgroundColor: T.ink }]}><Txt numberOfLines={1} style={{ fontFamily: T.title, fontSize: 20, color: on ? T.yellow : T.ink }}>{o.label}</Txt></Tap>;
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderWidth: 4, borderColor: T.ink, padding: 13, gap: 9, boxShadow: '5px 6px 0px #111111' },
  pow: { borderWidth: 4, borderColor: T.ink, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 12, boxShadow: '4px 5px 0px #111111' },
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 9, paddingBottom: 8 },
  square: { width: 50, height: 50, backgroundColor: '#fff', borderWidth: 4, borderColor: T.ink, alignItems: 'center', justifyContent: 'center' },
  caption: { flex: 1, minHeight: 50, backgroundColor: T.yellow, borderWidth: 4, borderColor: T.ink, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-1deg' }] },
  captionText: { fontFamily: T.title, color: T.ink, letterSpacing: 1, lineHeight: 32, paddingHorizontal: LEAN },
  sub: { fontFamily: T.text, fontSize: 14, lineHeight: 17, color: T.ink },
  content: { flexGrow: 1, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 14, gap: 16, width: '100%', maxWidth: 580, alignSelf: 'center' },
  foot: { paddingHorizontal: 16, paddingTop: 8, gap: 11, width: '100%', maxWidth: 580, alignSelf: 'center' },
  p: { fontFamily: T.text, fontSize: 19, lineHeight: 24, color: T.ink },
  bubble: { backgroundColor: '#fff', borderWidth: 4, borderColor: T.ink, borderRadius: 24, paddingHorizontal: 15, paddingVertical: 9 },
  field: { flex: 1, fontFamily: T.title, fontSize: 22, color: T.ink },
  chip: { minWidth: 52, minHeight: 48, paddingHorizontal: 9, backgroundColor: '#fff', borderWidth: 3.5, borderColor: T.ink, alignItems: 'center', justifyContent: 'center' },
});
