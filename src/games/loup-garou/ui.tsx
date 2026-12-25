import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { Avatar } from '@/core/players/Avatar';
import type { Player } from '@/core/players/types';
import { Icon, type IconName } from '@/core/ui/icons';
import { useLoop } from '@/core/ui/motion';
import { Tap } from '@/core/ui/Tap';
import { fitFont, Txt } from '@/core/ui/Txt';
import { common } from '@/i18n/common';
import { S } from './strings';
import { T } from './theme';

/** Mesure un bloc et dessine son fond derrière le contenu. */
function Drawn({ children, style, draw }: { children: ReactNode; style?: StyleProp<ViewStyle>; draw: (w: number, h: number) => ReactNode }) {
  const [box, setBox] = useState({ w: 0, h: 0 });
  return (
    <View style={[{ zIndex: 0 }, style]} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {box.w > 0 ? <View style={styles.back}><Svg width={box.w} height={box.h}>{draw(box.w, box.h)}</Svg></View> : null}
      {children}
    </View>
  );
}

/** Bannière à deux pointes : le bouton de Valbrume. */
export function Ribbon({ label, onPress, icon, disabled, tone = 'braise', style, small, sound, silent, testID }: {
  label: string; onPress: () => void; icon?: IconName; disabled?: boolean; tone?: 'braise' | 'nuit' | 'sang'; style?: StyleProp<ViewStyle>; small?: boolean; sound?: string; silent?: boolean; testID?: string;
}) {
  const colors = { braise: ['#F4A85A', '#C9611F', T.ink], nuit: ['#2C3A70', '#141C40', T.moon], sang: ['#C22C45', '#6E1022', '#FFEFE0'] }[tone] as [string, string, string];
  return (
    <Tap onPress={onPress} disabled={disabled} label={label} sound={silent ? null : sound ?? 'tap'} hapticKind={silent ? null : 'light'} style={[disabled && { opacity: 0.42 }, style]} testID={testID}>
      <Drawn
        style={[styles.ribbon, small && { minHeight: 50, paddingHorizontal: 20 }]}
        draw={(w, h) => (
          <>
            <Defs><LinearGradient id={`vb-r-${tone}`} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={colors[0]} /><Stop offset="1" stopColor={colors[1]} /></LinearGradient></Defs>
            <Path d={`M1 ${h / 2}L16 1.5H${w - 16}L${w - 1} ${h / 2}L${w - 16} ${h - 1.5}H16Z`} fill={`url(#vb-r-${tone})`} stroke={T.gold} strokeWidth={2} />
            <Path d={`M9 ${h / 2}L20 7H${w - 20}L${w - 9} ${h / 2}L${w - 20} ${h - 7}H20Z`} fill="none" stroke={tone === 'braise' ? '#7A3812' : T.gold} strokeOpacity={0.6} strokeWidth={1} />
          </>
        )}
      >
        {icon ? <Icon name={icon} size={small ? 20 : 24} color={colors[2]} weight={2.6} /> : null}
        <Txt numberOfLines={1} adjustsFontSizeToFit style={[styles.ribbonText, small && { fontSize: 21, lineHeight: 25 }, label.length > 22 && !small && { fontSize: 22 }, { color: colors[2] }]}>{label}</Txt>
      </Drawn>
    </Tap>
  );
}

/** Panneau en ogive, comme une fenêtre d'église. */
export function Arch({ children, style, tone = 'nuit' }: { children: ReactNode; style?: StyleProp<ViewStyle>; tone?: 'nuit' | 'parchemin' }) {
  const light = tone === 'parchemin';
  return (
    <Drawn
      style={[styles.arch, style]}
      draw={(w, h) => {
        const k = Math.min(58, h * 0.3);
        const shape = (o: number) => `M${o} ${h - o}V${k + o}C${o} ${k * 0.5 + o} ${w * 0.32} ${k * 0.42 + o} ${w / 2} ${o}C${w * 0.68} ${k * 0.42 + o} ${w - o} ${k * 0.5 + o} ${w - o} ${k + o}V${h - o}Z`;
        return (
          <>
            <Path d={shape(1.5)} fill={light ? T.parchment : 'rgba(10,15,36,0.86)'} stroke={T.gold} strokeWidth={2.4} />
            <Path d={shape(8)} fill="none" stroke={light ? '#B08A4A' : T.gold} strokeOpacity={0.55} strokeWidth={1} />
          </>
        );
      }}
    >
      {children}
    </Drawn>
  );
}

export function Title({ children, style, testID }: { children: ReactNode; style?: StyleProp<TextStyle>; testID?: string }) {
  return <Txt accessibilityRole="header" style={[styles.title, style]} testID={testID}>{children}</Txt>;
}
export function Tale({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Txt style={[styles.tale, style]}>{children}</Txt>;
}

/** En-tête discret : deux médaillons et le titre du chapitre. */
export function Crest({ title, sub, onQuit, onRules }: { title?: string; sub?: string; onQuit: () => void; onRules?: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.crest, { zIndex: 0, paddingTop: insets.top + 8 }]}>
      {title ? <Svg width="100%" height={insets.top + 104} style={styles.shade}><Defs><LinearGradient id="vb-tete" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#0A0F24" stopOpacity={0.72} /><Stop offset="0.6" stopColor="#0A0F24" stopOpacity={0.45} /><Stop offset="1" stopColor="#0A0F24" stopOpacity={0} /></LinearGradient></Defs><Rect width="100%" height="100%" fill="url(#vb-tete)" /></Svg> : null}
      <Tap onPress={onQuit} label={common.back} style={styles.medal} testID="quit"><Icon name="back" size={24} color={T.moon} /></Tap>
      <View style={{ flex: 1, alignItems: 'center' }}>
        {title ? <Txt numberOfLines={1} style={styles.crestTitle}>{title}</Txt> : null}
        {sub ? <Txt numberOfLines={1} style={styles.crestSub}>{sub}</Txt> : null}
      </View>
      {onRules ? <Tap onPress={onRules} label={S.rules} style={styles.medal} testID="rules"><Icon name="help" size={24} color={T.moon} /></Tap> : <View style={{ width: 50 }} />}
    </View>
  );
}

export function Page({ children, scene, crest, foot, align = 'center' }: { children: ReactNode; scene: ReactNode; crest?: ReactNode; foot?: ReactNode; align?: 'center' | 'flex-end' | 'flex-start' }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.page, scene !== null && { backgroundColor: T.night }]}>
      {scene}
      {crest}
      <ScrollView contentContainerStyle={[styles.content, { justifyContent: align }]} showsVerticalScrollIndicator={false}>{children}</ScrollView>
      {foot ? <View style={[styles.foot, { paddingBottom: insets.bottom + 14 }]}>{foot}</View> : null}
    </View>
  );
}

/** Médaillon d'une personne. */
export function Token({ player, size, on = false, off = false, gone = false, dark = false }: { player: Player; size: number; on?: boolean; off?: boolean; gone?: boolean; dark?: boolean }) {
  const pulse = useLoop(900, { active: on, rest: 1 });
  const ring = useAnimatedStyle(() => ({ opacity: 0.5 + pulse.value * 0.5, transform: [{ scale: 1.03 + pulse.value * 0.05 }] }));
  return (
    <View style={{ width: Math.max(size + 14, 64), alignItems: 'center', opacity: off ? 0.58 : 1 }}>
      <View style={{ width: size, height: size }}>
        {on ? <Animated.View style={[{ position: 'absolute', top: -6, left: -6, right: -6, bottom: -6, borderRadius: size, borderWidth: 4, borderColor: T.ember, boxShadow: '0px 0px 18px rgba(232,137,61,0.9)' }, ring]} /> : null}
        <View style={[styles.token, { borderRadius: size, borderColor: on ? '#FFD9A0' : gone ? '#5D6780' : T.gold, opacity: dark && !on ? 0.72 : 1 }]}>
          <View style={gone && { opacity: 0.6 }}><Avatar avatar={player.avatar} color={gone ? '#5D6780' : player.color} size={size - 6} /></View>
        </View>
      </View>
      <View style={[styles.nameTag, { backgroundColor: on ? T.ember : 'rgba(6,9,24,0.78)' }]}>
        <Txt numberOfLines={1} style={{ fontFamily: T.heavy, color: on ? T.ink : gone ? '#A6AFC5' : T.moon, fontSize: fitFont(player.name, { width: Math.max(size + 4, 52), max: 16, min: 9, ratio: 0.6 }), textDecorationLine: gone ? 'line-through' : 'none' }}>{player.name}</Txt>
      </View>
    </View>
  );
}

/** Choix en étendards : la pointe vers le bas marque la sélection. */
export function Banners<V extends string | number>({ label, value, options, onChange }: { label: string; value: V; options: readonly { value: V; label: string }[]; onChange: (v: V) => void }) {
  return (
    <View style={{ gap: 6 }}>
      <Txt style={styles.bannerLabel}>{label}</Txt>
      <View style={{ flexDirection: 'row', gap: 6 }} accessibilityRole="radiogroup">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Tap key={String(o.value)} onPress={() => onChange(o.value)} role="radio" checked={on} selected={on} label={`${label} : ${o.label}`} hapticKind="select" style={{ flex: 1 }}>
              <Drawn
                style={styles.banner}
                draw={(w, h) => <Path d={`M1.5 1.5H${w - 1.5}V${h - 12}L${w / 2} ${h - 1.5}L1.5 ${h - 12}Z`} fill={on ? T.ember : 'rgba(20,28,64,0.9)'} stroke={on ? '#FFD9A0' : '#5B6CA3'} strokeWidth={2} />}
              >
                <Txt numberOfLines={1} style={[styles.bannerText, { color: on ? T.ink : T.moon }]}>{o.label}</Txt>
              </Drawn>
            </Tap>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  back: { ...StyleSheet.absoluteFill, zIndex: -1 },
  page: { flex: 1, zIndex: 0 },
  content: { flexGrow: 1, paddingHorizontal: 18, paddingVertical: 10, gap: 14, width: '100%', maxWidth: 560, alignSelf: 'center' },
  foot: { paddingHorizontal: 18, paddingTop: 8, gap: 9, width: '100%', maxWidth: 560, alignSelf: 'center' },
  ribbon: { minHeight: 60, paddingHorizontal: 28, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  ribbonText: { fontFamily: T.title, fontSize: 26, lineHeight: 32, letterSpacing: 0.2, flexShrink: 1 },
  arch: { paddingTop: 44, paddingHorizontal: 22, paddingBottom: 22, alignItems: 'center', gap: 10 },
  title: { fontFamily: T.title, fontSize: 40, lineHeight: 44, color: T.moon, textAlign: 'center', textShadowColor: 'rgba(6,9,24,0.9)', textShadowRadius: 10, textShadowOffset: { width: 0, height: 2 } },
  tale: { fontFamily: T.body, fontSize: 19, lineHeight: 25, color: '#EBE3CE', textAlign: 'center' },
  shade: { position: 'absolute', left: 0, right: 0, top: 0, zIndex: -1, pointerEvents: 'none' },
  crest: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingBottom: 4 },
  medal: { width: 50, height: 50, borderRadius: 25, borderWidth: 2, borderColor: T.gold, backgroundColor: 'rgba(10,15,36,0.8)', alignItems: 'center', justifyContent: 'center' },
  crestTitle: { fontFamily: T.title, fontSize: 30, lineHeight: 34, color: T.moon, textShadowColor: 'rgba(6,9,24,0.95)', textShadowRadius: 8, textShadowOffset: { width: 0, height: 1 } },
  crestSub: { fontFamily: T.heavy, fontSize: 15, lineHeight: 19, color: '#FFE3B5', textShadowColor: 'rgba(6,9,24,0.95)', textShadowRadius: 6, textShadowOffset: { width: 0, height: 1 } },
  token: { flex: 1, borderWidth: 3, backgroundColor: '#3A4258', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  nameTag: { marginTop: -7, paddingHorizontal: 7, paddingVertical: 1, borderRadius: 4, maxWidth: '100%' },
  bannerLabel: { fontFamily: T.heavy, fontSize: 17, color: '#FFE3B5' },
  banner: { minHeight: 56, paddingBottom: 9, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  bannerText: {  fontFamily: T.heavy, fontSize: 16 },
});
