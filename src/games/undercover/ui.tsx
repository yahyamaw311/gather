import { useEffect, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Avatar } from '@/core/players/Avatar';
import type { Player } from '@/core/players/types';
import { Icon, type IconName } from '@/core/ui/icons';
import { useEnter, useReduced } from '@/core/ui/motion';
import { Tap } from '@/core/ui/Tap';
import { fitFont, Txt } from '@/core/ui/Txt';
import { common } from '@/i18n/common';
import { useScreen } from '@/core/ui/useScreen';
import { Desk } from './art';
import { S } from './strings';
import { T } from './theme';

/** Bouton en ruban d'étiqueteuse : lettres embossées sur plastique. */
export function Label({ label, onPress, icon, disabled, tone = 'rouge', small, style, sound, testID }: {
  label: string; onPress: () => void; icon?: IconName; disabled?: boolean; tone?: 'rouge' | 'noir' | 'papier'; small?: boolean; style?: StyleProp<ViewStyle>; sound?: string; testID?: string;
}) {
  const bg = tone === 'rouge' ? T.stamp : tone === 'noir' ? '#1F1C18' : T.paper;
  const fg = tone === 'papier' ? T.ink : '#FFF8E8';
  const { width } = useScreen();
  const size = fitFont(label.replace(/ /g, '_'), { width: Math.min(width, 560) - (icon ? 130 : 90), max: small ? 19 : 24, min: 14, ratio: 0.66 });
  return (
    <Tap onPress={onPress} disabled={disabled} label={label} sound={sound} sink={3} style={[styles.label, small && { minHeight: 50 }, { backgroundColor: bg, borderColor: tone === 'papier' ? T.kraftDark : 'rgba(255,255,255,0.18)' }, disabled && { opacity: 0.45 }, style]} testID={testID}>
      {icon ? <Icon name={icon} size={small ? 19 : 23} color={fg} weight={2.8} /> : null}
      <Txt numberOfLines={1} style={[styles.labelText, { color: fg, fontSize: size }]}>{label.toUpperCase()}</Txt>
    </Tap>
  );
}

/** Chemise cartonnée avec onglet : le cadre de tous les écrans. */
export function Folder({ tab, sub, children, foot, onQuit, onRules, center }: { tab: string; sub?: string; children: ReactNode; foot?: ReactNode; onQuit: () => void; onRules?: () => void; center?: boolean }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useScreen();
  return (
    <View style={styles.page}>
      <Desk width={width} height={height} />
      <View style={[styles.top, { paddingTop: insets.top + 6 }]}>
        <Tap onPress={onQuit} label={common.back} style={styles.round} testID="quit"><Icon name="back" size={24} color={T.paper} /></Tap>
        <View style={{ flex: 1, pointerEvents: 'none' }} />
        {onRules ? <Tap onPress={onRules} label={S.rules} style={styles.round} testID="rules"><Icon name="help" size={24} color={T.paper} /></Tap> : null}
      </View>
      <View style={styles.folder}>
        <View style={styles.tab}>
          <Txt accessibilityRole="header" numberOfLines={1} style={[styles.tabText, { fontSize: fitFont(tab.replace(/ /g, '_'), { width: Math.min(width, 560) * 0.62, max: 24, min: 15, ratio: 0.62 }) }]}>{tab.toUpperCase()}</Txt>
        </View>
        <View style={styles.sheet}>
          {sub ? <Txt style={styles.sub}>{sub}</Txt> : null}
          <ScrollView contentContainerStyle={[styles.content, center && { justifyContent: 'center' }]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">{children}</ScrollView>
        </View>
      </View>
      {foot ? <View style={[styles.foot, { paddingBottom: insets.bottom + 14 }]}>{foot}</View> : <View style={{ height: insets.bottom + 14 }} />}
    </View>
  );
}

export function Typed({ children, style, center }: { children: ReactNode; style?: StyleProp<TextStyle>; center?: boolean }) {
  return <Txt style={[styles.typed, center && { textAlign: 'center' }, style]}>{children}</Txt>;
}
export function Head({ children, style, testID }: { children: ReactNode; style?: StyleProp<TextStyle>; testID?: string }) {
  return <Txt accessibilityRole="header" testID={testID} style={[styles.head, style]}>{children}</Txt>;
}

/** Texte frappé lettre par lettre. */
export function Typewriter({ text, style, speed = 34 }: { text: string; style?: StyleProp<TextStyle>; speed?: number }) {
  const reduced = useReduced();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const timer = setInterval(() => setN((x) => {
      if (x >= text.length) clearInterval(timer);
      return x + 1;
    }), speed);
    return () => clearInterval(timer);
  }, [reduced, speed, text]);
  const shown = reduced ? text.length : n;
  return (
    <Txt accessibilityLabel={text} style={style}>
      {text.slice(0, shown)}
      <Txt style={{ color: 'transparent' }}>{text.slice(shown)}</Txt>
    </Txt>
  );
}

/** Polaroïd d'un membre du groupe, avec trombone. */
export function Photo({ player, width, ring = false, off = false, gone = false, tilt = 0 }: { player: Player; width: number; ring?: boolean; off?: boolean; gone?: boolean; tilt?: number }) {
  const pic = width - 14;
  return (
    <View style={[styles.photo, { width, transform: [{ rotate: `${tilt}deg` }], opacity: off ? 0.5 : 1 }]}>
      <View style={{ width: pic, height: pic, backgroundColor: gone ? '#8B857A' : player.color, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
        <Avatar avatar={player.avatar} color={player.color} size={pic * 0.96} shape="bare" />
      </View>
      <Txt numberOfLines={1} maxFontSizeMultiplier={1.1} style={[styles.photoName, { fontSize: fitFont(player.name, { width: pic, max: 17, min: 9, ratio: 0.62 }) }, gone && { textDecorationLine: 'line-through' }]}>{player.name}</Txt>
      {ring ? (
        <View style={{ position: 'absolute', left: -width * 0.1, top: -width * 0.08, pointerEvents: 'none' }}>
          <Svg width={width * 1.2} height={width * 1.4} viewBox="0 0 120 140"><Path d="M62 8C20 6 6 40 10 78C14 118 44 134 70 130C104 124 116 88 110 54C104 22 84 8 52 12" stroke={T.stamp} strokeWidth={6} fill="none" strokeLinecap="round" /></Svg>
        </View>
      ) : null}
    </View>
  );
}

/** Coup de tampon : arrive de haut, s'écrase, reste de travers. */
export function Stamp({ text, delay = 300, size: max = 40, tone = T.stamp }: { text: string; delay?: number; size?: number; tone?: string }) {
  const { width } = useScreen();
  const size = fitFont(text.replace(/ /g, '_'), { width: Math.min(width, 580) - 150, max, min: 18, ratio: 0.7 });
  const t = useEnter(240, delay);
  const style = useAnimatedStyle(() => ({ opacity: t.value < 0.02 ? 0 : 0.35 + t.value * 0.6, transform: [{ rotate: '-9deg' }, { scale: 2.3 - t.value * 1.3 }] }));
  return (
    <Animated.View style={[styles.stamp, { borderColor: tone }, style]}>
      <Txt numberOfLines={1} maxFontSizeMultiplier={1} style={{ fontFamily: T.title, fontSize: size, lineHeight: size * 1.16, color: tone, letterSpacing: 1.5 }}>{text.toUpperCase()}</Txt>
    </Animated.View>
  );
}

/** Ligne de formulaire à cocher. */
export function Boxes<V extends string | number | boolean>({ label, help, value, options, onChange }: { label: string; help?: string; value: V; options: readonly { value: V; label: string; disabled?: boolean }[]; onChange: (v: V) => void }) {
  return (
    <View style={styles.field}>
      <Txt style={styles.fieldLabel}>{label}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 16 }} accessibilityRole="radiogroup">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Tap key={String(o.value)} onPress={() => onChange(o.value)} disabled={o.disabled} role="radio" checked={on} selected={on} label={`${label} : ${o.label}`} hapticKind="select" sound="key2" style={[styles.box, o.disabled && { opacity: 0.35 }]}>
              <View style={styles.square}>{on ? <Svg width={26} height={26} viewBox="0 0 26 26"><Path d="M4 5L22 21M21 4L5 22" stroke={T.stamp} strokeWidth={4.4} strokeLinecap="round" /></Svg> : null}</View>
              <Txt style={[styles.boxText, on && { color: T.ink }]}>{o.label}</Txt>
            </Tap>
          );
        })}
      </View>
      {help ? <Txt style={styles.help}>{help}</Txt> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, zIndex: 0, backgroundColor: T.desk },
  // La chemise remonte entre les deux boutons : ils doivent rester au-dessus pour recevoir l'appui.
  top: { flexDirection: 'row', paddingHorizontal: 10, paddingBottom: 4, zIndex: 2, pointerEvents: 'box-none' },
  round: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', backgroundColor: T.deskDark, borderWidth: 2, borderColor: T.brass },
  folder: { flex: 1, width: '100%', maxWidth: 580, alignSelf: 'center', paddingHorizontal: 12, marginTop: -38 },
  tab: { alignSelf: 'center', minHeight: 44, paddingHorizontal: 20, paddingTop: 8, justifyContent: 'center', backgroundColor: T.kraft, borderTopLeftRadius: 12, borderTopRightRadius: 12, borderWidth: 2, borderBottomWidth: 0, borderColor: T.kraftDark, marginBottom: -2, zIndex: 1 },
  tabText: { fontFamily: T.title, color: T.ink, letterSpacing: 0.6 },
  sheet: { flex: 1, zIndex: 0, backgroundColor: T.kraft, borderWidth: 2, borderColor: T.kraftDark, borderRadius: 8, padding: 9, boxShadow: '0px 10px 22px rgba(0,0,0,0.45)' },
  sub: { fontFamily: T.bold, fontSize: 16, lineHeight: 20, color: '#4A3515', textAlign: 'center', paddingBottom: 7 },
  content: { flexGrow: 1, backgroundColor: T.paper, padding: 15, gap: 14, borderWidth: 1, borderColor: '#D9C79E' },
  foot: { paddingHorizontal: 14, paddingTop: 12, gap: 9, width: '100%', maxWidth: 580, alignSelf: 'center' },
  label: { minHeight: 58, borderRadius: 4, borderWidth: 2, borderStyle: 'solid', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 14, boxShadow: '0px 4px 0px rgba(0,0,0,0.4)' },
  labelText: { fontFamily: T.title, letterSpacing: 1.2, textShadowColor: 'rgba(0,0,0,0.25)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 1 },
  typed: { fontFamily: T.type, fontSize: 18, lineHeight: 25, color: T.ink },
  head: { fontFamily: T.title, fontSize: 32, lineHeight: 37, color: T.ink, textAlign: 'center' },
  photo: { backgroundColor: '#FFFDF6', padding: 7, paddingBottom: 5, alignItems: 'center', gap: 4, boxShadow: '0px 3px 7px rgba(42,37,30,0.4)' },
  photoName: { fontFamily: T.type, color: T.ink },
  stamp: { borderWidth: 5, borderRadius: 6, paddingHorizontal: 14, paddingVertical: 4, alignSelf: 'center' },
  field: { gap: 3, borderBottomWidth: 1.5, borderBottomColor: '#CDB98C', borderStyle: 'dashed', paddingBottom: 9 },
  fieldLabel: { fontFamily: T.title, fontSize: 19, color: T.ink },
  box: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8 },
  square: { width: 28, height: 28, borderWidth: 2.4, borderColor: T.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFDF6' },
  boxText: { fontFamily: T.type, fontSize: 19, color: T.soft },
  help: { fontFamily: T.type, fontSize: 15, lineHeight: 19, color: T.soft },
});
