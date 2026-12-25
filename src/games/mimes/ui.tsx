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
import { Drape, Theatre, TicketShape } from './art';
import { S } from './strings';
import { T } from './theme';

/** Plaque de laiton gravée : le bouton principal. */
export function Plaque({ label, onPress, icon, disabled, quiet, style, sound, testID }: { label: string; onPress: () => void; icon?: IconName; disabled?: boolean; quiet?: boolean; style?: StyleProp<ViewStyle>; sound?: string | null; testID?: string }) {
  const { width } = useScreen();
  const size = fitFont(label.replace(/ /g, '_'), { width: Math.min(width, 560) - (icon ? 112 : 78), max: quiet ? 20 : 26, min: 14, ratio: 0.6 });
  const fg = quiet ? T.cream : T.ink;
  return (
    <Tap onPress={onPress} disabled={disabled} label={label} sound={sound} sink={3} style={[styles.plaque, quiet && { backgroundColor: 'rgba(43,17,22,0.88)', borderColor: T.gold }, disabled && { opacity: 0.45 }, style]} testID={testID}>
      <View style={[styles.engraved, { minHeight: quiet ? 44 : 54, borderColor: quiet ? 'rgba(224,169,59,0.5)' : T.goldDark }]}>
        {icon ? <Icon name={icon} size={quiet ? 20 : 24} color={fg} weight={2.8} /> : null}
        <Txt numberOfLines={1} style={{ fontFamily: T.title, fontSize: size, color: fg }}>{label}</Txt>
      </View>
    </Tap>
  );
}

/** Bouton en forme de billet. */
export function Ticket({ label, icon, onPress, width, height, color, fg, disabled, testID, sub }: { label: string; icon: IconName; onPress: () => void; width: number; height: number; color: string; fg: string; disabled?: boolean; testID?: string; sub?: string }) {
  return (
    <Tap onPress={onPress} disabled={disabled} label={label} sound={null} hapticKind={null} sink={4} style={{ width, height, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.45 : 1 }} testID={testID}>
      <TicketShape width={width} height={height} color={color} edge={T.goldDark} />
      <Icon name={icon} size={26} color={fg} weight={3.4} />
      <Txt numberOfLines={1} style={{ fontFamily: T.title, color: fg, fontSize: fitFont(label.replace(/ /g, '_'), { width: width - 50, max: 24, min: 15, ratio: 0.62 }) }}>{label}</Txt>
      {sub ? <Txt numberOfLines={1} style={{ fontFamily: T.text, fontSize: 12, color: fg }}>{sub}</Txt> : null}
    </Tap>
  );
}

/** Tête de page posée sur le lambrequin. */
export function Header({ title, sub, onQuit, onRules }: { title: string; sub?: string; onQuit: () => void; onRules?: () => void }) {
  const { width } = useScreen();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 5 }]}>
      <Tap onPress={onQuit} label={common.back} style={styles.round} testID="quit"><Icon name="back" size={24} color={T.ink} weight={3} /></Tap>
      <View style={{ flex: 1, alignItems: 'center' }}>
        <Txt accessibilityRole="header" numberOfLines={1} style={{ fontFamily: T.title, color: T.cream, lineHeight: 32, fontSize: fitFont(title.replace(/ /g, '_'), { width: Math.min(width, 580) - 150, max: 27, min: 16, ratio: 0.62 }) }}>{title}</Txt>
        {sub ? <Txt numberOfLines={1} style={{ fontFamily: T.text, color: '#FFE2A6', fontSize: 14.5, lineHeight: 18 }}>{sub}</Txt> : null}
      </View>
      {onRules ? <Tap onPress={onRules} label={S.rules} style={styles.round} testID="rules"><Icon name="help" size={24} color={T.ink} weight={3} /></Tap> : <View style={{ width: 48 }} />}
    </View>
  );
}
/** Hauteur du lambrequin, encoche comprise. */
export function useValance(): number {
  return useSafeAreaInsets().top + 74;
}

export function Page({ title, sub, children, foot, onQuit, onRules, center, closed }: { title: string; sub?: string; children: ReactNode; foot?: ReactNode; onQuit: () => void; onRules?: () => void; center?: boolean; closed?: boolean }) {
  const { width, height } = useScreen();
  const insets = useSafeAreaInsets();
  const valance = useValance();
  return (
    <View style={{ flex: 1, zIndex: 0, backgroundColor: T.night }}>
      <View style={{ ...StyleSheet.absoluteFill, zIndex: -1 }}>
        <Theatre width={width} height={height} valance={valance} />
        {closed ? <View style={{ ...StyleSheet.absoluteFill }}><Drape width={width} height={height * 0.94} folds={9} /><View style={{ position: 'absolute', top: 0 }}><Drape width={width} height={valance} folds={7} /></View></View> : null}
      </View>
      <Header title={title} sub={sub} onQuit={onQuit} onRules={onRules} />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={[styles.content, center && { justifyContent: 'center' }]} showsVerticalScrollIndicator={false}>{children}</ScrollView>
      {foot ? <View style={[styles.foot, { paddingBottom: insets.bottom + 14 }]}>{foot}</View> : <View style={{ height: insets.bottom + 10 }} />}
    </View>
  );
}

/** Feuille de programme, double filet doré. */
export function Programme({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={styles.paper}><View style={[styles.paperIn, style]}>{children}</View></View>;
}
export function P({ children, style, center }: { children: ReactNode; style?: StyleProp<TextStyle>; center?: boolean }) {
  return <Txt style={[styles.p, center && { textAlign: 'center' }, style]}>{children}</Txt>;
}
export function H({ children, size = 30, color = T.ink, style, testID }: { children: ReactNode; size?: number; color?: string; style?: StyleProp<TextStyle>; testID?: string }) {
  return <Txt accessibilityRole="header" testID={testID} style={[{ fontFamily: T.title, fontSize: size, lineHeight: size * 1.22, color, textAlign: 'center' }, style]}>{children}</Txt>;
}
export function Medal({ player, size, ring = T.gold }: { player: Player; size: number; ring?: string }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: Math.max(3, size * 0.055), borderColor: ring, backgroundColor: player.color, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}><Avatar avatar={player.avatar} color={player.color} size={size * 0.86} shape="bare" /></View>;
}

export function Choice<V extends number>({ label, value, options, onChange }: { label: string; value: V; options: readonly { value: V; label: string }[]; onChange: (v: V) => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Txt style={{ flex: 1, fontFamily: T.text, fontSize: 18, color: T.ink }}>{label}</Txt>
      <View style={{ flexDirection: 'row', gap: 7 }} accessibilityRole="radiogroup">
        {options.map((o) => {
          const on = o.value === value;
          return <Tap key={o.value} onPress={() => onChange(o.value)} role="radio" checked={on} selected={on} label={`${label} : ${o.label}`} hapticKind="select" style={[styles.choice, on && { backgroundColor: T.velvet, borderColor: T.velvetDark }]}><Txt numberOfLines={1} style={{ fontFamily: T.title, fontSize: 18, color: on ? T.cream : T.ink }}>{o.label}</Txt></Tap>;
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  plaque: { backgroundColor: T.gold, borderRadius: 8, borderWidth: 2, borderColor: '#F7D98C', padding: 4, boxShadow: '0px 4px 0px #5A3D08' },
  engraved: { borderWidth: 1.5, borderRadius: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 8 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, minHeight: 58, gap: 6 },
  round: { width: 48, height: 48, borderRadius: 24, backgroundColor: T.cream, borderWidth: 3, borderColor: T.gold, alignItems: 'center', justifyContent: 'center' },
  content: { flexGrow: 1, paddingHorizontal: 18, paddingTop: 24, paddingBottom: 12, gap: 13, width: '100%', maxWidth: 560, alignSelf: 'center' },
  foot: { paddingHorizontal: 18, paddingTop: 8, gap: 10, width: '100%', maxWidth: 560, alignSelf: 'center' },
  paper: { backgroundColor: T.cream, borderRadius: 5, padding: 5, borderWidth: 3, borderColor: T.gold },
  paperIn: { borderWidth: 1.4, borderColor: T.goldDark, borderRadius: 2, padding: 11, gap: 9 },
  p: { fontFamily: T.text, fontSize: 17, lineHeight: 23, color: T.ink },
  choice: { minWidth: 54, minHeight: 48, paddingHorizontal: 8, borderRadius: 4, borderWidth: 2, borderColor: T.goldDark, backgroundColor: '#FFFBF0', alignItems: 'center', justifyContent: 'center' },
});
