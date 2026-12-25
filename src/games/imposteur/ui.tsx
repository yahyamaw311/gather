import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Polygon } from 'react-native-svg';

import { hasImage } from '@/assets/images';
import { Avatar } from '@/core/players/Avatar';
import type { Player } from '@/core/players/types';
import { ArtSlot } from '@/core/ui/ArtSlot';
import { Icon, type IconName } from '@/core/ui/icons';
import { useLoop } from '@/core/ui/motion';
import { Tap } from '@/core/ui/Tap';
import { fitFont, Txt } from '@/core/ui/Txt';
import { common } from '@/i18n/common';
import { SuspectBody } from './art';
import { T } from './theme';

/** Plaque à coins coupés : la forme de toute l'interface de Faux Frère. */
export function CutPlate({ children, fill, stroke, cut = 14, style, strokeWidth = 2 }: {
  children?: ReactNode; fill: string; stroke?: string; cut?: number; style?: StyleProp<ViewStyle>; strokeWidth?: number;
}) {
  const [box, setBox] = useState({ w: 0, h: 0 });
  const { w, h } = box;
  const o = strokeWidth / 2;
  return (
    <View style={[{ zIndex: 0 }, style]} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {w > 0 ? (
        <View style={styles.back}><Svg width={w} height={h}>
          <Polygon
            points={`${cut},${o} ${w - o},${o} ${w - o},${h - cut} ${w - cut},${h - o} ${o},${h - o} ${o},${cut}`}
            fill={fill} stroke={stroke} strokeWidth={stroke ? strokeWidth : 0}
          />
        </Svg></View>
      ) : null}
      {children}
    </View>
  );
}

export function NeonButton({ label, onPress, icon, disabled, tone = 'neon', style, sound, small, testID }: {
  label: string; onPress: () => void; icon?: IconName; disabled?: boolean; tone?: 'neon' | 'dark'; style?: StyleProp<ViewStyle>; sound?: string; small?: boolean; testID?: string;
}) {
  const hot = tone === 'neon' && !disabled;
  return (
    <Tap onPress={onPress} disabled={disabled} label={label} sound={sound} style={[hot && styles.glow, disabled && { opacity: 0.45 }, style]} testID={testID}>
      <CutPlate fill={hot ? T.neon : '#1D070D'} stroke={hot ? '#FFB3BA' : T.bloodSoft} style={styles.button}>
        {icon ? <Icon name={icon} size={24} color={hot ? T.black : T.white} weight={2.8} /> : null}
        <Txt style={[styles.buttonText, small && { fontSize: label.length > 26 ? 16.5 : 20, letterSpacing: label.length > 26 ? 0 : 0.4 }, { color: hot ? T.black : T.white }]} numberOfLines={1} adjustsFontSizeToFit>{label.toUpperCase()}</Txt>
      </CutPlate>
    </Tap>
  );
}

export function Head({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Txt accessibilityRole="header" style={[styles.head, style]}>{children}</Txt>;
}
export function Body({ children, style, center }: { children: ReactNode; style?: StyleProp<TextStyle>; center?: boolean }) {
  return <Txt style={[styles.body, center && { textAlign: 'center' }, style]}>{children}</Txt>;
}

/** Bandeau de partie : sortir, dossier, règles. */
export function TopBar({ title, sub, onQuit, onRules }: { title: string; sub?: string; onQuit: () => void; onRules?: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top + 6 }]}>
      <Tap onPress={onQuit} label={common.back} style={styles.barButton} testID="quit"><Icon name="back" size={26} color={T.white} /></Tap>
      <View style={styles.barTitle}>
        <Txt style={[styles.barText, title.length > 20 && { fontSize: 19, letterSpacing: 0.6 }]} numberOfLines={1}>{title.toUpperCase()}</Txt>
        {sub ? <Txt style={styles.barSub} numberOfLines={1}>{sub}</Txt> : null}
      </View>
      {onRules ? <Tap onPress={onRules} label="Règles" style={styles.barButton} testID="rules"><Icon name="help" size={26} color={T.white} /></Tap> : <View style={styles.barButton} />}
    </View>
  );
}

/** Page à défilement de secours : le contenu occupe l'écran, et défile s'il est trop haut. */
export function Page({ children, bar, foot, backdrop, center }: { children: ReactNode; bar?: ReactNode; foot?: ReactNode; backdrop: ReactNode; center?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.page}>
      <View style={StyleSheet.absoluteFill}>{backdrop}</View>
      {bar}
      <ScrollView contentContainerStyle={[styles.content, center && { justifyContent: 'center' }]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      {foot ? <View style={[styles.foot, { paddingBottom: insets.bottom + 14 }]}>{foot}</View> : null}
    </View>
  );
}

/** Suspect debout devant la toise : avatar, costume et pancarte. */
export function Suspect({ player, width, lit = true, target = false, tone = 0, badge }: { player: Player; width: number; lit?: boolean; target?: boolean; tone?: number; badge?: ReactNode }) {
  const pulse = useLoop(700, { active: target, rest: 1 });
  const aim = useAnimatedStyle(() => ({ opacity: 0.55 + pulse.value * 0.45, transform: [{ scale: 1.08 - pulse.value * 0.08 }] }));
  return (
    <View style={{ width, alignItems: 'center' }}>
      <View style={{ width, height: width * 1.5 }}>
        <ArtSlot slot="imposteur.corps" fit="contain" style={{ position: 'absolute', bottom: 0, width, height: width * 1.16, opacity: !lit && hasImage('imposteur.corps') ? 0.32 : 1 }}>
          <SuspectBody width={width} lit={lit} tone={tone} />
        </ArtSlot>
        <View style={{ position: 'absolute', top: 0, left: width * 0.16, opacity: lit ? 1 : 0.32 }}>
          <Avatar avatar={player.avatar} color={player.color} size={width * 0.68} />
        </View>
        {target ? (
          <Animated.View style={[{ position: 'absolute', top: -width * 0.05, left: width * 0.1 }, aim]}>
            <Svg width={width * 0.8} height={width * 0.8} viewBox="0 0 100 100">
              <Path d="M50 8A42 42 0 1 1 49.9 8M50 0V22M50 78V100M0 50H22M78 50H100" stroke={T.neon} strokeWidth={6} fill="none" />
            </Svg>
          </Animated.View>
        ) : null}
        {badge ? <View style={{ position: 'absolute', right: 0, top: width * 0.4 }}>{badge}</View> : null}
        <View style={[styles.placard, { left: width * 0.06, right: width * 0.06, borderColor: target ? T.neon : lit ? T.white : '#4A2B31', backgroundColor: target ? T.neon : lit ? T.white : '#1D0D11' }]}>
          <Txt numberOfLines={1} style={[styles.placardText, { fontSize: fitFont(player.name, { width: width * 0.88 - 14, max: 21, min: 8, ratio: 0.64 }), color: lit || target ? T.black : '#A98389' }]}>{player.name.toUpperCase()}</Txt>
        </View>
      </View>
    </View>
  );
}

/** Rangée de choix façon interrupteurs. */
export function Choice<V extends string | number>({ label, value, options, onChange, help }: {
  label: string; value: V; options: readonly { value: V; label: string }[]; onChange: (v: V) => void; help?: string;
}) {
  return (
    <View style={{ gap: 7 }}>
      <Txt style={styles.choiceLabel}>{label.toUpperCase()}</Txt>
      <View style={styles.choiceRow} accessibilityRole="radiogroup">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Tap key={String(o.value)} onPress={() => onChange(o.value)} role="radio" selected={on} checked={on} label={`${label} : ${o.label}`} hapticKind="select" style={styles.choiceCell}>
              <CutPlate cut={9} fill={on ? T.neon : '#1D070D'} stroke={on ? '#FFB3BA' : '#5A1722'} style={styles.choiceInner}>
                <Txt numberOfLines={1} adjustsFontSizeToFit style={[styles.choiceText, { color: on ? T.black : T.white }]}>{o.label}</Txt>
              </CutPlate>
            </Tap>
          );
        })}
      </View>
      {help ? <Txt style={styles.choiceHelp}>{help}</Txt> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  back: { ...StyleSheet.absoluteFill, zIndex: -1 },
  page: { flex: 1, zIndex: 0, backgroundColor: T.black },
  content: { flexGrow: 1, paddingHorizontal: 18, paddingVertical: 12, gap: 16, width: '100%', maxWidth: 560, alignSelf: 'center' },
  foot: { paddingHorizontal: 18, paddingTop: 10, gap: 10, width: '100%', maxWidth: 560, alignSelf: 'center' },
  glow: { boxShadow: '0px 0px 22px rgba(255,36,64,0.55)' },
  button: { minHeight: 60, paddingHorizontal: 20, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  buttonText: { fontFamily: T.title, fontSize: 25, letterSpacing: 1, flexShrink: 1 },
  head: { fontFamily: T.title, fontSize: 38, lineHeight: 41, color: T.white, letterSpacing: 0.5 },
  body: { fontFamily: T.body, fontSize: 18, lineHeight: 25, color: '#E5CFCF' },
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 8, borderBottomWidth: 2, borderBottomColor: T.blood, backgroundColor: 'rgba(11,4,6,0.72)' },
  barButton: { width: 50, height: 50, alignItems: 'center', justifyContent: 'center' },
  barTitle: { flex: 1, alignItems: 'center' },
  barText: { fontFamily: T.title, fontSize: 23, color: T.white, letterSpacing: 1.5 },
  barSub: { fontFamily: T.bold, fontSize: 14, color: T.pink },
  placard: { position: 'absolute', bottom: 0, borderWidth: 2, paddingHorizontal: 4, paddingVertical: 3, alignItems: 'center' },
  placardText: { fontFamily: T.title, fontSize: 18, letterSpacing: 0.6 },
  choiceLabel: { fontFamily: T.head, fontSize: 17, color: T.pink, letterSpacing: 1.6 },
  choiceRow: { flexDirection: 'row', gap: 8 },
  choiceCell: { flex: 1 },
  choiceInner: { minHeight: 50, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  choiceText: { fontFamily: T.bold, fontSize: 16.5 },
  choiceHelp: { fontFamily: T.body, fontSize: 15, lineHeight: 20, color: T.grey },
});
