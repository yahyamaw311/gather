import { memo, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Stop } from 'react-native-svg';

import { ArtSlot } from '@/core/ui/ArtSlot';
import { useLoop } from '@/core/ui/motion';
import type { CoverProps } from '@/core/ui/Stage';
import { useScreen } from '@/core/ui/useScreen';
import type { CardProps } from '../types';
import { T } from './theme';

const LEAF = 'M0 0Q34 -40 96 -34Q132 -30 150 0Q132 30 96 34Q34 40 0 0Z';
const CUTS = 'M40 -26L52 -8M66 -33L74 -9M92 -35L96 -9M116 -29L114 -8M40 26L52 8M66 33L74 9M92 35L96 9M116 29L114 8';
/** Feuille de bananier, tige à l'origine. */
function Leaf({ x, y, r, s, color, vein }: { x: number; y: number; r: number; s: number; color: string; vein: string }) {
  return <G transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><Path d={LEAF} fill={color} /><Path d="M4 0H146" stroke={vein} strokeWidth={4} strokeLinecap="round" /><Path d={CUTS} stroke={vein} strokeWidth={2.4} strokeLinecap="round" opacity={0.6} /></G>;
}

/** L'île : ciel, lagon, vagues, plage et feuillage. */
export const Island = memo(function Island({ width: w, height: h, leaves = true }: { width: number; height: number; leaves?: boolean }) {
  const sea = h * 0.4;
  const beach = h * 0.68;
  const u = w / 390;
  return (
    <View style={{ ...StyleSheet.absoluteFill, zIndex: -1 }}>
      <Svg width={w} height={h}>
        <Defs>
          <LinearGradient id="air" x1="0" x2="0" y1="0" y2="1"><Stop offset="0" stopColor="#7DE3E0" /><Stop offset="1" stopColor="#E9FBE0" /></LinearGradient>
          <LinearGradient id="mer" x1="0" x2="0" y1="0" y2="1"><Stop offset="0" stopColor="#0FA3A0" /><Stop offset="1" stopColor="#5FE0C8" /></LinearGradient>
          <LinearGradient id="sable" x1="0" x2="0" y1="0" y2="1"><Stop offset="0" stopColor={T.sand} /><Stop offset="1" stopColor="#F4CF8E" /></LinearGradient>
        </Defs>
        <Path d={`M0 0H${w}V${sea + 4}H0Z`} fill="url(#air)" /><Circle cx={w * 0.76} cy={h * 0.2} r={w * 0.12} fill={T.mango} /><Circle cx={w * 0.76} cy={h * 0.2} r={w * 0.16} fill={T.mango} opacity={0.25} />
        <Path d={`M${-w * 0.1} ${sea}Q${w * 0.14} ${h * 0.24} ${w * 0.36} ${sea}Z`} fill="#3BA37E" /><Path d={`M${w * 0.18} ${sea}Q${w * 0.36} ${h * 0.31} ${w * 0.55} ${sea}Z`} fill="#55BD93" />
        <Path d={`M0 ${sea}H${w}V${h}H0Z`} fill="url(#mer)" />
        {[0.08, 0.15, 0.22].map((k, i) => <Path key={k} d={`M${-w * 0.1 * i} ${sea + h * k}${Array.from({ length: 7 }, () => `q${w * 0.05} -9 ${w * 0.1} 0t${w * 0.1} 0`).join('')}`} stroke="#D8FFF2" strokeWidth={4} opacity={0.5} fill="none" strokeLinecap="round" />)}
        <Path d={`M0 ${beach}Q${w * 0.25} ${beach - 26} ${w * 0.55} ${beach}T${w} ${beach - 8}V${h}H0Z`} fill="#E6FFF4" opacity={0.8} transform="translate(0 -9)" /><Path d={`M0 ${beach}Q${w * 0.25} ${beach - 26} ${w * 0.55} ${beach}T${w} ${beach - 8}V${h}H0Z`} fill="url(#sable)" />
        <Path d={`M${w * 0.14} ${h * 0.8}q10 -14 20 0q-10 9 -20 0M${w * 0.82} ${h * 0.87}q12 -16 24 0q-12 11 -24 0`} fill="#F08A7A" opacity={0.75} /><Ellipse cx={w * 0.7} cy={h * 0.78} rx={13} ry={6} fill="#D9AE67" opacity={0.6} />
        {leaves ? (
          <>
            <Leaf x={-14 * u} y={h * 0.03} r={52} s={1.15 * u} color="#0A5A43" vein="#16906B" /><Leaf x={-22 * u} y={h * 0.09} r={16} s={1.1 * u} color={T.jungle} vein="#1FA77D" /><Leaf x={w * 0.24} y={-20 * u} r={74} s={0.9 * u} color="#128A63" vein="#38C091" />
            <Leaf x={w + 14 * u} y={h * 0.02} r={132} s={1.15 * u} color="#0A5A43" vein="#16906B" /><Leaf x={w + 24 * u} y={h * 0.1} r={166} s={1.05 * u} color={T.jungle} vein="#1FA77D" />
            <Leaf x={-18 * u} y={h * 0.99} r={-48} s={1.15 * u} color={T.jungle} vein="#1FA77D" /><Leaf x={w + 16 * u} y={h * 1} r={-132} s={1.2 * u} color="#0A5A43" vein="#16906B" />
          </>
        ) : null}
      </Svg>
    </View>
  );
});

/** Coco, le toucan. */
export const Toucan = memo(function Toucan({ size, mood = 'content' }: { size: number; mood?: 'content' | 'surpris' }) {
  return (
    <ArtSlot slot="jamais.toucan" fit="contain" zoom={1.16} style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        <Path d="M12 176H176" stroke="#8A5A33" strokeWidth={13} strokeLinecap="round" /><Path d="M48 118Q22 150 30 190L58 184Q60 150 78 140Z" fill="#0B2B2A" />
        <Path d="M46 90Q42 34 92 32Q136 32 136 84Q140 150 96 168Q50 164 46 90Z" fill="#12383A" /><Path d="M80 62Q124 50 128 92Q128 132 100 138Q74 128 74 92Z" fill={T.sand} />
        <Path d="M50 96Q40 140 74 158Q90 130 74 96Z" fill="#0B2B2A" /><Path d="M80 168V180M102 168V180" stroke={T.mango} strokeWidth={8} strokeLinecap="round" />
        <Path d={mood === 'surpris' ? 'M116 62Q170 38 192 78Q190 92 180 84Q150 78 118 84Z' : 'M116 62Q176 42 194 92Q192 106 182 98Q152 90 118 94Z'} fill={T.mango} stroke="#0B2B2A" strokeWidth={4} strokeLinejoin="round" /><Path d={mood === 'surpris' ? 'M118 90Q150 92 166 108Q150 118 118 104Z' : 'M118 90Q152 86 176 98Q150 114 118 104Z'} fill={T.hibiscus} stroke="#0B2B2A" strokeWidth={4} strokeLinejoin="round" /><Path d="M172 66Q190 78 194 92Q182 82 168 78Z" fill="#0B2B2A" />
        <Circle cx={100} cy={72} r={mood === 'surpris' ? 17 : 14} fill="#4FD6E8" /><Circle cx={102} cy={72} r={9} fill="#0B2B2A" /><Circle cx={105} cy={69} r={3} fill="#fff" />
        <Path d="M70 36Q66 12 84 8M82 32Q84 10 102 10" stroke={T.hibiscus} strokeWidth={8} strokeLinecap="round" fill="none" />
      </Svg>
    </ArtSlot>
  );
});

export const Coconut = memo(function Coconut({ size, full = true }: { size: number; full?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" opacity={full ? 1 : 0.28}>
      <Circle cx={20} cy={20} r={18} fill="#7A4A26" /><Path d="M6 14Q16 3 31 8M4 22Q8 34 20 37" stroke="#A56B3C" strokeWidth={3} fill="none" strokeLinecap="round" /><Circle cx={15} cy={17} r={3} fill="#3A200E" /><Circle cx={25} cy={17} r={3} fill="#3A200E" /><Circle cx={20} cy={25} r={3} fill="#3A200E" />
    </Svg>
  );
});

/** Galet : forme douce aux bords irréguliers, support de toutes les cartes. */
export const Pebble = memo(function Pebble({ width: w, height: h, color, edge }: { width: number; height: number; color: string; edge: string }) {
  const r = Math.min(w, h) * 0.24;
  const k = r * 0.35;
  const d = `M${r} ${k * 0.5}Q${w * 0.5} ${-k * 0.15} ${w - r} ${k * 0.4}Q${w - k * 0.2} ${k * 0.4} ${w - k * 0.45} ${r}Q${w + k * 0.12} ${h * 0.5} ${w - k * 0.5} ${h - r}Q${w - k * 0.5} ${h - k * 0.2} ${w - r} ${h - k * 0.45}Q${w * 0.5} ${h + k * 0.1} ${r} ${h - k * 0.4}Q${k * 0.3} ${h - k * 0.5} ${k * 0.5} ${h - r}Q${-k * 0.12} ${h * 0.5} ${k * 0.45} ${r}Q${k * 0.4} ${k * 0.5} ${r} ${k * 0.5}Z`;
  return <Svg width={w} height={h + 9} style={{ position: 'absolute', left: 0, top: 0 }}><Path d={d} fill={edge} transform="translate(0 7)" /><Path d={d} fill={color} /></Svg>;
});

export function Bobbing({ children, by = 7, ms = 1900 }: { children: ReactNode; by?: number; ms?: number }) {
  const t = useLoop(ms);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: interpolate(t.value, [0, 1], [by, -by]) }, { rotate: `${interpolate(t.value, [0, 1], [-2.5, 2.5])}deg` }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

export function Card({ width, height, animate }: CardProps) {
  const t = useLoop(1700, { active: animate });
  const nod = useAnimatedStyle(() => ({ transform: [{ rotate: `${interpolate(t.value, [0, 1], [-5, 5])}deg` }] }));
  return (
    <View style={{ width, height, overflow: 'hidden', backgroundColor: T.lagoon }}>
      <Island width={width} height={height} />
      <Animated.View style={[{ position: 'absolute', left: width * 0.14, top: height * 0.13, transformOrigin: 'bottom' }, nod]}><Toucan size={width * 0.74} /></Animated.View>
    </View>
  );
}

const SWEEP = ['#0A5A43', T.jungle, '#128A63', '#1FA77D'];
/** Transition : une vague monte pendant que de grandes feuilles se referment. */
export function LeafCover({ p }: CoverProps) {
  const { width: w, height: h } = useScreen();
  const wave = useAnimatedStyle(() => ({ transform: [{ translateY: interpolate(p.value, [0, 1, 2], [h + 60, -50, h + 60], 'clamp') }] }));
  const left = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(p.value, [0, 1, 2], [-w, 0, -w], 'clamp') }, { rotate: `${interpolate(p.value, [0, 1, 2], [-24, 0, -24], 'clamp')}deg` }] }));
  const right = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(p.value, [0, 1, 2], [w, 0, w], 'clamp') }, { rotate: `${interpolate(p.value, [0, 1, 2], [24, 0, 24], 'clamp')}deg` }] }));
  const s = h / 620;
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: w, height: h + 60 }, wave]}><Svg width={w} height={h + 60}><Path d={`M0 30Q${w * 0.17} 0 ${w * 0.34} 26T${w * 0.68} 26T${w * 1.02} 26V${h + 60}H0Z`} fill="#D8FFF2" /><Path d={`M0 48Q${w * 0.17} 18 ${w * 0.34} 44T${w * 0.68} 44T${w * 1.02} 44V${h + 60}H0Z`} fill={T.lagoon} /></Svg></Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: w, height: h }, left]}><Svg width={w} height={h}>{[0.02, 0.27, 0.52, 0.77, 1].map((y, i) => <Leaf key={y} x={-40} y={h * y} r={i * 9 - 18} s={Math.max((w * 0.95) / 150, 1.7 * s)} color={SWEEP[i % 4]!} vein="#38C091" />)}</Svg></Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: w, height: h }, right]}><Svg width={w} height={h}>{[0.14, 0.4, 0.65, 0.9].map((y, i) => <Leaf key={y} x={w + 40} y={h * y} r={180 - i * 9 + 12} s={Math.max((w * 0.95) / 150, 1.7 * s)} color={SWEEP[(i + 2) % 4]!} vein="#38C091" />)}</Svg></Animated.View>
    </View>
  );
}

/** Éclaboussure d'une chute dans le lagon. */
export function Splash({ size }: { size: number }) {
  return (
    <Svg width={size} height={size * 0.62} viewBox="0 0 200 124">
      <Path d="M52 96Q30 60 16 66Q34 40 60 74Q56 26 74 14Q82 40 84 70Q92 20 108 6Q114 34 112 70Q126 30 144 24Q148 50 134 78Q158 48 182 62Q164 66 148 96Z" fill="#D8FFF2" stroke={T.lagoon} strokeWidth={5} strokeLinejoin="round" /><Ellipse cx={100} cy={102} rx={90} ry={17} fill={T.lagoon} /><Ellipse cx={100} cy={99} rx={62} ry={9} fill="#D8FFF2" />
      <Circle cx={36} cy={34} r={6} fill="#D8FFF2" /><Circle cx={164} cy={30} r={7} fill="#D8FFF2" /><Circle cx={92} cy={4} r={4} fill="#D8FFF2" />
    </Svg>
  );
}
