import { memo, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { ArtSlot } from '@/core/ui/ArtSlot';
import { useLoop } from '@/core/ui/motion';
import type { CoverProps } from '@/core/ui/Stage';
import { useScreen } from '@/core/ui/useScreen';
import type { CardProps } from '../types';
import type { Mode } from './logic/engine';
import { T } from './theme';

/** Pan de velours : plis réguliers et frange dorée. */
export const Drape = memo(function Drape({ width, height, folds = 6, fringe = 14 }: { width: number; height: number; folds?: number; fringe?: number }) {
  const w = width / folds;
  const wave = Array.from({ length: folds }, (_, i) => `Q${(i + 0.5) * w} ${height + 8} ${(i + 1) * w} ${height - 5}`).join('');
  return (
    <Svg width={width} height={height + 8}>
      <Defs><LinearGradient id="pli" x1="0" x2="1" y1="0" y2="0"><Stop offset="0" stopColor={T.velvetDark} /><Stop offset="0.38" stopColor="#C42240" /><Stop offset="0.6" stopColor={T.velvet} /><Stop offset="1" stopColor="#5A0715" /></LinearGradient></Defs>
      {Array.from({ length: folds }, (_, i) => <Path key={i} d={`M${i * w} 0H${(i + 1) * w + 0.6}V${height - 5}Q${(i + 0.5) * w} ${height + 8} ${i * w} ${height - 5}Z`} fill="url(#pli)" />)}
      {fringe ? <><Path d={`M0 ${height - 5}${wave}V${height - 5 - fringe}H0Z`} fill="none" /><Path d={`M0 ${height - fringe}${Array.from({ length: folds }, (_, i) => `Q${(i + 0.5) * w} ${height + 10 - fringe} ${(i + 1) * w} ${height - fringe}`).join('')}`} stroke={T.gold} strokeWidth={5} fill="none" /><Path d={`M0 ${height - 6}${Array.from({ length: folds }, (_, i) => `Q${(i + 0.5) * w} ${height + 5} ${(i + 1) * w} ${height - 6}`).join('')}`} stroke={T.gold} strokeWidth={8} strokeDasharray="2.5 2.5" fill="none" /></> : null}
    </Svg>
  );
});

/** La scène : toile peinte, planches en perspective, rideaux relevés et lambrequin. */
export const Theatre = memo(function Theatre({ width: w, height: h, valance }: { width: number; height: number; valance: number }) {
  const floor = h * 0.72;
  const side = (
    <G>
      <Path d={`M0 0H${w * 0.27}Q${w * 0.23} ${h * 0.34} ${w * 0.055} ${h * 0.52}Q${w * 0.13} ${h * 0.64} ${w * 0.12} ${h * 0.79}H0Z`} fill={T.velvet} />
      <Path d={`M${w * 0.2} 0Q${w * 0.18} ${h * 0.32} ${w * 0.045} ${h * 0.51}M${w * 0.12} 0Q${w * 0.11} ${h * 0.3} ${w * 0.03} ${h * 0.51}M${w * 0.045} ${h * 0.54}Q${w * 0.09} ${h * 0.66} ${w * 0.08} ${h * 0.785}M${w * 0.025} ${h * 0.54}V${h * 0.785}`} stroke={T.velvetDark} strokeWidth={6} fill="none" />
      <Path d={`M0 ${h * 0.51}Q${w * 0.04} ${h * 0.545} ${w * 0.075} ${h * 0.515}`} stroke={T.gold} strokeWidth={9} fill="none" strokeLinecap="round" /><Path d={`M0 ${h * 0.79}H${w * 0.12}`} stroke={T.gold} strokeWidth={6} />
    </G>
  );
  return (
    <View style={StyleSheet.absoluteFill}>
      <Svg width={w} height={h}>
        <Defs>
          <LinearGradient id="ciel" x1="0" x2="0" y1="0" y2="1"><Stop offset="0" stopColor="#101A33" /><Stop offset="1" stopColor="#3A5488" /></LinearGradient>
          <LinearGradient id="sol" x1="0" x2="0" y1="0" y2="1"><Stop offset="0" stopColor="#A87042" /><Stop offset="1" stopColor="#5D3718" /></LinearGradient>
          <LinearGradient id="faisceau" x1="0" x2="0" y1="0" y2="1"><Stop offset="0" stopColor="#FFF3C4" stopOpacity="0.42" /><Stop offset="1" stopColor="#FFF3C4" stopOpacity="0.06" /></LinearGradient>
        </Defs>
        <Rect width={w} height={floor + 2} fill="url(#ciel)" />
        <Circle cx={w * 0.72} cy={h * 0.25} r={w * 0.1} fill="#5B75AE" /><Circle cx={w * 0.76} cy={h * 0.235} r={w * 0.085} fill="#24355F" />
        <Path d={`M0 ${floor}V${h * 0.6}L${w * 0.18} ${h * 0.55}L${w * 0.3} ${h * 0.6}V${h * 0.56}H${w * 0.36}V${h * 0.62}L${w * 0.52} ${h * 0.57}L${w * 0.7} ${h * 0.63}V${h * 0.58}H${w * 0.75}V${h * 0.62}L${w * 0.88} ${h * 0.55}L${w} ${h * 0.6}V${floor}Z`} fill="#22335E" />
        <Rect y={floor} width={w} height={h - floor} fill="url(#sol)" /><Path d={Array.from({ length: 9 }, (_, i) => `M${w * (0.1 + i * 0.1)} ${floor}L${w * (-0.7 + i * 0.3)} ${h}`).join('')} stroke="#4A2A10" strokeWidth={2} opacity={0.6} /><Path d={`M0 ${floor}H${w}`} stroke="#4A2A10" strokeWidth={3} />
        <Path d={`M${w * 0.42} 0H${w * 0.58}L${w * 0.86} ${h * 0.86}H${w * 0.14}Z`} fill="url(#faisceau)" /><Ellipse cx={w / 2} cy={h * 0.85} rx={w * 0.37} ry={h * 0.045} fill="#FFF3C4" opacity={0.3} />
        {side}<G transform={`translate(${w} 0) scale(-1 1)`}>{side}</G>
      </Svg>
      <View style={{ position: 'absolute', top: 0, left: 0 }}><Drape width={w} height={valance} folds={7} /></View>
    </View>
  );
});

export type Pose = 'mur' | 'salut' | 'chut' | 'bravo';
const ARMS: Record<Pose, { d: string; hands: [number, number][] }> = {
  mur: { d: 'M74 128Q42 128 34 92M126 128Q158 128 166 92', hands: [[33, 84], [167, 84]] },
  salut: { d: 'M74 128Q52 152 62 176M126 128Q160 118 172 142', hands: [[63, 180], [175, 146]] },
  chut: { d: 'M74 128Q50 152 66 174M126 128Q152 134 118 98', hands: [[68, 178], [112, 92]] },
  bravo: { d: 'M74 128Q38 104 44 56M126 128Q162 104 156 56', hands: [[44, 48], [156, 48]] },
};
/** Pierrot, le mime en marinière. */
export const Pierrot = memo(function Pierrot({ size, pose = 'mur' }: { size: number; pose?: Pose }) {
  const arm = ARMS[pose];
  return (
    <ArtSlot slot="mimes.pierrot" fit="contain" zoom={1.12} style={{ width: size, height: size * 1.3 }}>
      <Svg width={size} height={size * 1.3} viewBox="0 0 200 260">
        <Defs><ClipPath id="buste"><Path d="M70 116Q100 104 130 116L136 190H64Z" /></ClipPath></Defs>
        <Path d="M68 186H132L128 246H106L100 206L94 246H72Z" fill="#232733" /><Path d="M66 246H96V254H58Q58 248 66 246ZM104 246H134Q142 248 142 254H104Z" fill="#0F1118" />
        <Path d={arm.d} stroke="#fff" strokeWidth={21} fill="none" strokeLinecap="round" /><Path d={arm.d} stroke="#27407A" strokeWidth={21} fill="none" strokeDasharray="5 8" />
        <Path d="M70 116Q100 104 130 116L136 190H64Z" fill="#fff" /><G clipPath="url(#buste)"><Path d="M60 126H140M60 141H140M60 156H140M60 171H140M60 186H140" stroke="#27407A" strokeWidth={6} /></G>
        <Path d="M80 113L76 190M120 113L124 190" stroke="#232733" strokeWidth={7} /><Path d="M82 108Q100 122 118 108L122 118Q100 132 78 118Z" fill={T.velvet} />
        {arm.hands.map(([x, y]) => <Circle key={x} cx={x} cy={y} r={13} fill="#fff" stroke="#C9CDD8" strokeWidth={2} />)}
        <Ellipse cx={100} cy={72} rx={35} ry={39} fill="#FFFDF8" stroke="#D9CDB8" strokeWidth={2} />
        <Path d="M60 50Q58 20 104 20T144 46Q104 34 60 50Z" fill="#232733" /><Path d="M104 20V11" stroke="#232733" strokeWidth={6} strokeLinecap="round" />
        <Circle cx={86} cy={70} r={5} fill="#1A1A22" /><Circle cx={114} cy={70} r={5} fill="#1A1A22" /><Path d="M86 58V82M114 58V82" stroke="#1A1A22" strokeWidth={2.6} strokeLinecap="round" /><Path d="M76 55Q85 47 93 54M107 54Q115 47 124 55" stroke="#1A1A22" strokeWidth={3.4} fill="none" strokeLinecap="round" />
        <Circle cx={77} cy={86} r={6} fill="#F2A7A7" /><Circle cx={123} cy={86} r={6} fill="#F2A7A7" />
        {pose === 'mur' || pose === 'chut' ? <Ellipse cx={100} cy={93} rx={6} ry={7} fill={T.velvet} /> : <Path d="M86 90Q100 106 114 90Q100 96 86 90Z" fill={T.velvet} stroke={T.velvet} strokeWidth={3} strokeLinejoin="round" />}
      </Svg>
    </ArtSlot>
  );
});

/** Symbole de chaque acte. */
export const ModeIcon = memo(function ModeIcon({ mode, size }: { mode: Mode; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 80 80">
      <Circle cx={40} cy={40} r={38} fill={T.gold} /><Circle cx={40} cy={40} r={33} fill={T.cream} stroke={T.goldDark} strokeWidth={1.5} />
      {mode === 'parole' ? <><Path d="M18 26H62V50H42L30 61V50H18Z" fill={T.velvet} /><Path d="M25 34H55M25 42H47" stroke={T.cream} strokeWidth={3.6} strokeLinecap="round" /></>
        : mode === 'mot' ? <><Path d="M20 24H60V52H42L30 62V52H20Z" fill={T.velvet} /><Path d="M35 33L41 30V46M35 46H47" stroke={T.cream} strokeWidth={4.4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></>
          : <Path d="M25 45L21 31Q20 26 24 26T30 31L33 39L31 20Q31 15 35 15T40 20L41 37L45 19Q46 14 50 15T53 21L50 40L56 29Q59 25 62 28T62 35L55 53Q51 64 41 64T27 55Z" fill="#fff" stroke={T.velvet} strokeWidth={3.6} strokeLinejoin="round" />}
    </Svg>
  );
});

/** Rampe de coquilles lumineuses : elles s'éteignent de gauche à droite avec le temps. */
export const Footlights = memo(function Footlights({ width, lit, total = 9, hot }: { width: number; lit: number; total?: number; hot?: boolean }) {
  const w = width / total;
  const r = Math.min(w * 0.42, 17);
  return (
    <Svg width={width} height={34}>
      {Array.from({ length: total }, (_, i) => {
        const on = i >= total - lit;
        const x = (i + 0.5) * w;
        return <G key={i}>{on ? <Circle cx={x} cy={18} r={r * 0.95} fill={hot ? '#FF8A5C' : '#FFE9A8'} opacity={0.95} /> : null}<Path d={`M${x - r} 32Q${x - r} ${32 - r * 1.25} ${x} ${32 - r * 1.25}T${x + r} 32Z`} fill={on ? T.gold : '#5B4630'} stroke={T.goldDark} strokeWidth={1.6} /><Path d={`M${x} 32V${33 - r * 1.2}M${x} 32L${x - r * 0.6} ${34 - r}M${x} 32L${x + r * 0.6} ${34 - r}`} stroke={T.goldDark} strokeWidth={1.4} /></G>;
      })}
    </Svg>
  );
});

/** Billet à souche dentelée, à la taille demandée. */
export function TicketShape({ width: w, height: h, color, edge }: { width: number; height: number; color: string; edge: string }) {
  const r = 9;
  return (
    <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
      <Path d={`M8 1.5H${w - 8}L${w - 1.5} 8V${h / 2 - r}A${r} ${r} 0 0 0 ${w - 1.5} ${h / 2 + r}V${h - 8}L${w - 8} ${h - 1.5}H8L1.5 ${h - 8}V${h / 2 + r}A${r} ${r} 0 0 0 1.5 ${h / 2 - r}V8Z`} fill={color} stroke={edge} strokeWidth={2.5} strokeLinejoin="round" />
      <Path d={`M18 7V${h - 7}M${w - 18} 7V${h - 7}`} stroke={edge} strokeWidth={2} strokeDasharray="3 4" />
    </Svg>
  );
}

export function Card({ width, height, animate }: CardProps) {
  const t = useLoop(2600, { active: animate });
  const sway = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(t.value, [0, 1], [-width * 0.045, width * 0.045]) }, { rotate: `${interpolate(t.value, [0, 1], [-4, 4])}deg` }] }));
  return (
    <View style={{ width, height, overflow: 'hidden', backgroundColor: T.night }}>
      <Theatre width={width} height={height} valance={height * 0.12} />
      <Animated.View style={[{ position: 'absolute', left: width * 0.21, top: height * 0.13, transformOrigin: 'bottom' }, sway]}><Pierrot size={width * 0.58} /></Animated.View>
    </View>
  );
}

/** Transition : le grand rideau se ferme, puis se rouvre. */
export function CurtainCover({ p }: CoverProps) {
  const { width, height } = useScreen();
  const half = Math.ceil(width / 2) + 1;
  const left = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(p.value, [0, 1, 2], [-half, 0, -half], 'clamp') }] }));
  const right = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(p.value, [0, 1, 2], [half, 0, half], 'clamp') }] }));
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, left]}><Drape width={half} height={height + 6} folds={4} /></Animated.View>
      <Animated.View style={[{ position: 'absolute', right: 0, top: 0 }, right]}><Drape width={half} height={height + 6} folds={4} /></Animated.View>
    </View>
  );
}

/** Cadre de carte suspendu à deux cordes. */
export function Hanging({ children, width, height, rope }: { children: ReactNode; width: number; height: number; rope: number }) {
  return (
    <View style={{ width, height: height + rope }}>
      <Svg width={width} height={rope + 8} style={{ position: 'absolute', top: 0 }}><Path d={`M${width * 0.2} 0V${rope + 6}M${width * 0.8} 0V${rope + 6}`} stroke={T.gold} strokeWidth={4} strokeDasharray="7 2" /></Svg>
      <View style={{ marginTop: rope, height, backgroundColor: T.cream, borderWidth: 6, borderColor: T.gold, borderRadius: 6, padding: 6 }}><View style={{ flex: 1, borderWidth: 1.6, borderColor: T.goldDark, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10, gap: 6 }}>{children}</View></View>
    </View>
  );
}
