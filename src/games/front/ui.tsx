import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { Avatar } from '@/core/players/Avatar';
import type { Player } from '@/core/players/types';
import { useBox } from '@/core/shell/landscape';
import { Icon, type IconName } from '@/core/ui/icons';
import { Tap } from '@/core/ui/Tap';
import { fitFont, Txt } from '@/core/ui/Txt';
import { common } from '@/i18n/common';
import { Studio } from './art';
import { S } from './strings';
import { T } from './theme';

/** Touche de pupitre : capsule épaisse qui s'enfonce, reflet en haut. */
export function Key({ label, onPress, icon, disabled, tone = 'lime', small, width, style, sound, testID }: {
  label: string; onPress: () => void; icon?: IconName; disabled?: boolean; tone?: 'lime' | 'pink' | 'ghost' | 'found' | 'passed'; small?: boolean; width: number; style?: StyleProp<ViewStyle>; sound?: string | null; testID?: string;
}) {
  const bg = { lime: T.lime, pink: '#D6116F', ghost: T.deep, found: T.found, passed: T.passed }[tone];
  const edge = { lime: '#93B80A', pink: '#8A0A48', ghost: '#040727', found: '#06592F', passed: '#7A2807' }[tone];
  const fg = tone === 'lime' ? T.night : '#FFFFFF';
  const size = fitFont(label.replace(/ /g, '_'), { width: width - (icon ? 78 : 40), max: small ? 19 : 26, min: 13, ratio: 0.76 });
  return (
    <Tap onPress={onPress} disabled={disabled} label={label} sound={sound} sink={4} style={[styles.key, { width, minHeight: small ? 50 : 62, backgroundColor: bg, borderBottomColor: edge, borderColor: tone === 'ghost' ? T.cyan : 'rgba(255,255,255,0.35)' }, disabled && { opacity: 0.4 }, style]} testID={testID}>
      <View style={[styles.shine, { opacity: tone === 'ghost' ? 0.08 : 0.3 }]} />
      {icon ? <Icon name={icon} size={small ? 20 : 25} color={fg} weight={3.2} /> : null}
      <Txt numberOfLines={1} style={{ fontFamily: T.title, fontSize: size, color: fg }}>{label.toUpperCase()}</Txt>
    </Tap>
  );
}

export function Round({ icon, label, onPress, style, testID }: { icon: IconName; label: string; onPress: () => void; style?: StyleProp<ViewStyle>; testID?: string }) {
  return <Tap onPress={onPress} label={label} style={[styles.round, style]} testID={testID}><Icon name={icon} size={24} color="#fff" weight={3} /></Tap>;
}

export function Big({ children, size, style, testID }: { children: ReactNode; size: number; style?: StyleProp<TextStyle>; testID?: string }) {
  return <Txt accessibilityRole="header" testID={testID} maxFontSizeMultiplier={1.05} style={[styles.big, { fontSize: size, lineHeight: size * 1.14 }, style]}>{children}</Txt>;
}
export function P({ children, style, center }: { children: ReactNode; style?: StyleProp<TextStyle>; center?: boolean }) {
  return <Txt style={[styles.p, center && { textAlign: 'center' }, style]}>{children}</Txt>;
}

/** Candidat sous un projecteur rond. */
export function Star({ player, size, off = false, name = true }: { player: Player; size: number; off?: boolean; name?: boolean }) {
  return (
    <View style={{ alignItems: 'center', width: size + 8, opacity: off ? 0.4 : 1 }}>
      <View style={{ width: size, height: size, borderRadius: size, borderWidth: 4, borderColor: off ? '#7787E8' : T.lime, backgroundColor: player.color, overflow: 'hidden' }}><Avatar avatar={player.avatar} color={player.color} size={size - 8} /></View>
      {name ? <Txt numberOfLines={1} maxFontSizeMultiplier={1.1} style={{ fontFamily: T.bold, color: '#fff', marginTop: 3, fontSize: fitFont(player.name, { width: size + 6, max: 18, min: 11, ratio: 0.6 }) }}>{player.name}</Txt> : null}
    </View>
  );
}

/** Page en coulisses (portrait) ou en scène (paysage). */
export function Page({ children, foot, title, sub, onQuit, onRules, scroll = true }: { children: ReactNode; foot?: ReactNode; title: string; sub?: string; onQuit: () => void; onRules?: () => void; scroll?: boolean }) {
  const box = useBox();
  const w = box.width - box.left - box.right;
  return (
    <View style={{ flex: 1, zIndex: 0, backgroundColor: T.blue, paddingLeft: box.left, paddingRight: box.right }}>
      <Studio width={box.width} height={box.height} calm />
      <View style={[styles.top, { paddingTop: box.top + 6 }]}>
        <Round icon="back" label={common.back} onPress={onQuit} testID="quit" />
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Big size={fitFont(title.replace(/ /g, '_'), { width: w - 150, max: 28, min: 15, ratio: 0.76 })}>{title.toUpperCase()}</Big>
          {sub ? <P style={{ fontSize: 15, lineHeight: 19, color: T.bulb }}>{sub}</P> : null}
        </View>
        {onRules ? <Round icon="help" label={S.rules} onPress={onRules} testID="rules" /> : <View style={{ width: 50 }} />}
      </View>
      {scroll ? <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>{children}</ScrollView> : <View style={{ flex: 1 }}>{children}</View>}
      {foot ? <View style={{ paddingTop: 8, paddingBottom: box.bottom + 12, alignItems: 'center', gap: 9 }}>{foot}</View> : null}
    </View>
  );
}

/** Rangée de choix : pastilles lumineuses. */
export function Lights<V extends string | number>({ label, value, options, onChange }: { label: string; value: V; options: readonly { value: V; label: string }[]; onChange: (v: V) => void }) {
  return (
    <View style={{ gap: 7 }}>
      <Txt style={styles.field}>{label}</Txt>
      <View style={{ flexDirection: 'row', gap: 9 }} accessibilityRole="radiogroup">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Tap key={String(o.value)} onPress={() => onChange(o.value)} role="radio" checked={on} selected={on} label={`${label} : ${o.label}`} hapticKind="select" style={[styles.light, on && { backgroundColor: T.lime, borderColor: '#fff' }]}>
              <Txt numberOfLines={1} style={{ fontFamily: T.title, fontSize: 19, color: on ? T.night : '#fff' }}>{o.label}</Txt>
            </Tap>
          );
        })}
      </View>
    </View>
  );
}

/** Taille du mot : la plus grande qui tient sur une à trois lignes dans la zone donnée. */
export function wordSize(text: string, width: number, height: number): { size: number; lines: number } {
  return [1, 2, 3].map((lines) => ({ lines, size: Math.min(fitFont(lines === 1 ? text.replace(/[ -]/g, '_') : text, { width, max: 150, min: 24, ratio: 0.78, lines }), Math.floor(height / lines / 1.14)) })).reduce((best, x) => (x.size > best.size ? x : best));
}

const styles = StyleSheet.create({
  key: { borderRadius: 40, borderWidth: 2.5, borderBottomWidth: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 14, overflow: 'hidden' },
  shine: { position: 'absolute', left: 16, right: 16, top: 4, height: 9, borderRadius: 9, backgroundColor: '#fff' },
  round: { width: 50, height: 50, borderRadius: 25, backgroundColor: T.deep, borderWidth: 3, borderColor: T.cyan, alignItems: 'center', justifyContent: 'center' },
  big: { fontFamily: T.title, color: '#fff', textAlign: 'center' },
  p: { fontFamily: T.text, fontSize: 18, lineHeight: 24, color: '#fff' },
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8, paddingBottom: 6 },
  content: { flexGrow: 1, paddingHorizontal: 16, paddingVertical: 10, gap: 16, width: '100%', maxWidth: 900, alignSelf: 'center' },
  field: { fontFamily: T.bold, fontSize: 19, color: T.bulb },
  light: { flex: 1, minHeight: 52, borderRadius: 30, backgroundColor: T.deep, borderWidth: 2.5, borderColor: T.cyan, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
});
