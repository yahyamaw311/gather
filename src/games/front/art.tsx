import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { ArtSlot } from '@/core/ui/ArtSlot';
import { useLoop } from '@/core/ui/motion';
import type { CoverProps } from '@/core/ui/Stage';
import { useScreen } from '@/core/ui/useScreen';
import type { CardProps } from '../types';
import type { Category } from './content/words';
import { T } from './theme';

const wedge = (a: number, w: number, r: number) => `M0 0L${r * Math.cos(a)} ${r * Math.sin(a)}L${r * Math.cos(a + w)} ${r * Math.sin(a + w)}Z`;
const RAYS = Array.from({ length: 14 }, (_, i) => wedge((i * Math.PI) / 7, Math.PI / 14, 100)).join('');

/** Rayons qui tournent lentement derrière l'enseigne. */
export function Rays({ size, color = T.cyan, opacity = 0.16, active = true }: { size: number; color?: string; opacity?: number; active?: boolean }) {
  const t = useLoop(60000, { yoyo: false, active });
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${t.value * 360}deg` }] }));
  return <Animated.View style={[{ width: size, height: size }, spin]}><Svg width={size} height={size} viewBox="-100 -100 200 200"><Path d={RAYS} fill={color} opacity={opacity} /></Svg></Animated.View>;
}

/** Le plateau : dégradé, rayons, estrade en perspective et projecteurs. */
export const Studio = memo(function Studio({ width, height, calm = false }: { width: number; height: number; calm?: boolean }) {
  const d = Math.hypot(width, height) * 1.1;
  const floor = height * 0.72;
  return (
    <View style={{ ...StyleSheet.absoluteFill, zIndex: -1, backgroundColor: T.blue, overflow: 'hidden' }}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs><LinearGradient id="ta-fond" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#0A1466" /><Stop offset="0.6" stopColor="#1B34D0" /><Stop offset="1" stopColor="#1226AA" /></LinearGradient></Defs>
        <Rect width={width} height={height} fill="url(#ta-fond)" />
      </Svg>
      {calm ? null : <View style={{ position: 'absolute', left: (width - d) / 2, top: height * 0.42 - d / 2 }}><Rays size={d} /></View>}
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Path d={`M0 ${height}V${floor + 20}Q${width / 2} ${floor - 26} ${width} ${floor + 20}V${height}Z`} fill={T.night} />
        <G stroke={T.pink} strokeOpacity={0.55} strokeWidth={2.4}>{Array.from({ length: 11 }, (_, i) => <Path key={i} d={`M${width / 2 + (i - 5) * width * 0.07} ${floor}L${width / 2 + (i - 5) * width * 0.34} ${height}`} />)}</G>
        <Path d={`M0 ${floor + 20}Q${width / 2} ${floor - 26} ${width} ${floor + 20}`} stroke={T.pink} strokeWidth={6} fill="none" />
        {calm ? null : <G fill={T.bulb} opacity={0.13}><Path d={`M0 0L${width * 0.62} ${height}H${width * 0.24}Z`} /><Path d={`M${width} 0L${width * 0.38} ${height}H${width * 0.76}Z`} /></G>}
      </Svg>
    </View>
  );
});

/** Cadre d'ampoules. `lit` : part encore allumée, de 0 à 1, qui sert de minuterie. */
export const Bulbs = memo(function Bulbs({ width, height, lit = 1, hot = false }: { width: number; height: number; lit?: number; hot?: boolean }) {
  const gap = 34;
  const nx = Math.max(4, Math.round((width - 28) / gap));
  const ny = Math.max(2, Math.round((height - 28) / gap));
  const pts: [number, number][] = [];
  const x = (i: number) => 14 + (i * (width - 28)) / nx;
  const y = (i: number) => 14 + (i * (height - 28)) / ny;
  for (let i = 0; i < nx; i++) pts.push([x(i), 14]);
  for (let i = 0; i < ny; i++) pts.push([width - 14, y(i)]);
  for (let i = nx; i > 0; i--) pts.push([x(i), height - 14]);
  for (let i = ny; i > 0; i--) pts.push([14, y(i)]);
  const on = Math.ceil(lit * pts.length);
  const color = hot ? '#FF5B4D' : T.bulb;
  return (
    <Svg width={width} height={height} style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
      <Rect x={14} y={14} width={width - 28} height={height - 28} rx={18} fill="none" stroke={T.pink} strokeWidth={24} />
      <Rect x={3} y={3} width={width - 6} height={height - 6} rx={26} fill="none" stroke={T.lime} strokeWidth={4} />
      {pts.map(([cx, cy], i) => (i < on ? <G key={i}><Circle cx={cx} cy={cy} r={10.5} fill={color} opacity={0.32} /><Circle cx={cx} cy={cy} r={7} fill={color} /><Circle cx={cx - 2} cy={cy - 2} r={2.2} fill="#fff" /></G> : <Circle key={i} cx={cx} cy={cy} r={6} fill="#7A1449" />))}
    </Svg>
  );
});

/** Micro Max : illustration de secours, remplacée par front.mascotte si elle est fournie. */
export const MicroMax = memo(function MicroMax({ size }: { size: number }) {
  return (
    <ArtSlot slot="front.mascotte" fit="contain" zoom={1.24} style={{ width: size, height: size * 1.3 }}>
      <Svg width={size} height={size * 1.3} viewBox="0 0 200 260">
        <Path d="M56 150Q14 158 22 112M144 150Q190 150 182 98" stroke={T.night} strokeWidth={11} fill="none" strokeLinecap="round" /><Circle cx={22} cy={106} r={13} fill="#fff" stroke={T.night} strokeWidth={5} /><Circle cx={182} cy={92} r={13} fill="#fff" stroke={T.night} strokeWidth={5} />
        <Path d="M72 128H128L120 236H80Z" fill={T.pink} stroke={T.night} strokeWidth={6} strokeLinejoin="round" /><Path d="M66 122H134V142H66Z" fill={T.lime} stroke={T.night} strokeWidth={6} strokeLinejoin="round" />
        <Circle cx={100} cy={70} r={58} fill="#C9D4F5" stroke={T.night} strokeWidth={6} /><G stroke="#8FA0D8" strokeWidth={3} fill="none"><Path d="M46 52Q100 76 154 52M42 78Q100 104 158 78M62 30Q56 70 74 120M100 12V128M138 30Q144 70 126 120" /></G>
        <Path d="M38 54H162L156 82Q136 94 112 80L100 66L88 80Q64 94 44 82Z" fill={T.night} /><Path d="M56 60L74 60L62 78ZM118 60L136 60L124 78Z" fill={T.cyan} /><Path d="M74 98Q100 122 126 98Z" fill="#fff" stroke={T.night} strokeWidth={5} strokeLinejoin="round" />
        <Path d="M80 236Q74 254 56 254M120 236Q126 254 144 254" stroke={T.night} strokeWidth={11} fill="none" strokeLinecap="round" />
      </Svg>
    </ArtSlot>
  );
});

const ICON: Record<Category, string> = {
  animaux: 'M24 26a10 9 0 0 1 10 12q0 6-10 5q-10 1-10-5a10 9 0 0 1 10-12ZM10 18a4 5 0 1 1 0 10a4 5 0 0 1 0-10ZM38 18a4 5 0 1 1 0 10a4 5 0 0 1 0-10ZM18 7a4 6 0 1 1 0 12a4 6 0 0 1 0-12ZM30 7a4 6 0 1 1 0 12a4 6 0 0 1 0-12Z',
  manger: 'M12 6v12q0 6 5 7v18h4V25q5-1 5-7V6h-3v11h-2V6h-4v11h-2V6ZM32 6q8 4 6 20h-3v17h-4V6Z',
  metiers: 'M18 12V8q0-3 3-3h6q3 0 3 3v4h10q3 0 3 3v8q-9 5-19 5T5 23v-8q0-3 3-3Zm4 0h4V9h-4ZM5 28q9 4 19 4t19-4v10q0 3-3 3H8q-3 0-3-3Z',
  objets: 'M16 8a11 11 0 1 1-1 22l-2-1v14h-6v-6H3v-6h4L17 21a11 11 0 0 1-1-13ZM22 14a4 4 0 1 0 1 8a4 4 0 0 0-1-8Z',
  sports: 'M24 5a19 19 0 1 1 0 38a19 19 0 0 1 0-38ZM24 15l-9 7l4 10h10l4-10Z',
  monde: 'M22 5v38a19 19 0 0 1-10-7q-5-12 0-24a19 19 0 0 1 10-7ZM26 5a19 19 0 0 1 10 7q5 12 0 24a19 19 0 0 1-10 7ZM8 15q-4 9 0 18a19 19 0 0 1 0-18ZM40 15q4 9 0 18a19 19 0 0 0 0-18Z',
  legendes: 'M5 14l9 9l10-15l10 15l9-9l-4 22H9ZM9 39h30v4H9Z',
  actions: 'M28 4a5 5 0 1 1 0 10a5 5 0 0 1 0-10ZM22 15l9 3l4 7l7 1v4l-9-1l-3-4l-2 7l6 6l2 9h-5l-2-7l-8-7l-3 7H7v-4h8l4-15l-5 2l-2 6l-4-1l3-9Z',
  fete: 'M24 4q12 0 12 14T24 34q-12-2-12-16T24 4ZM21 34h6l2 4h-3q-4 3 0 6l-2 2q-6-4-2-8h-3Z',
  nature: 'M42 6q2 24-14 30q-9 3-15-1L6 43l-3-3l8-9q-4-8 2-15Q21 6 42 6ZM34 14Q20 20 14 31Q26 26 34 14Z',
};
export const CategoryIcon = memo(function CategoryIcon({ id, size, color }: { id: Category; size: number; color: string }) {
  return <View style={{ width: size, height: size }}><Svg width={size} height={size} viewBox="0 0 48 48"><Path d={ICON[id]} fill={color} fillRule="evenodd" /></Svg></View>;
});

/** Schéma du geste : tête de profil et téléphone incliné. `dir` 0 : posé, 1 : vers le bas, -1 : vers le haut. */
export const Gesture = memo(function Gesture({ size, dir, tone = '#fff' }: { size: number; dir: -1 | 0 | 1; tone?: string }) {
  const color = dir === 1 ? '#3BE28A' : dir === -1 ? '#FF9A52' : T.lime;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Path d="M14 98V84Q4 76 6 52Q8 24 36 24Q58 24 60 46L66 58L60 62V70Q60 78 50 78H44V98Z" fill={tone} />
      <G transform={`rotate(${dir * 34} 68 38)`}><Rect x={63} y={10} width={11} height={50} rx={4} fill={color} stroke={T.night} strokeWidth={3} /></G>
      {dir ? <Path d={dir === 1 ? 'M88 26Q98 50 82 68M82 68l1-12M82 68l11-5' : 'M88 58Q98 34 80 14M80 14l1 12M80 14l12 4'} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
    </Svg>
  );
});

export function Card({ width, height, animate }: CardProps) {
  const t = useLoop(1500, { active: animate });
  const hop = useAnimatedStyle(() => ({ transform: [{ translateY: interpolate(t.value, [0, 1], [0, -7]) }, { rotate: `${interpolate(t.value, [0, 1], [-3, 3])}deg` }] }));
  return (
    <View style={{ width, height, overflow: 'hidden', backgroundColor: T.blue }}>
      <Studio width={width} height={height} calm={!animate} />
      <View style={{ position: 'absolute', left: width * 0.05, right: width * 0.05, top: height * 0.04, height: height * 0.62 }}><Bulbs width={width * 0.9} height={height * 0.62} /></View>
      <Animated.View style={[{ position: 'absolute', left: width * 0.24, top: height * 0.13 }, hop]}><MicroMax size={width * 0.52} /></Animated.View>
    </View>
  );
}

const RINGS = [T.pink, T.lime, T.cyan, T.deep];
/** Transition : quatre anneaux grandissent depuis le centre, puis la scène se lève. */
export function RingsCover({ p }: CoverProps) {
  const { width, height } = useScreen();
  const d = Math.hypot(width, height) + 40;
  const lift = useAnimatedStyle(() => ({ transform: [{ translateY: interpolate(p.value, [1, 2], [0, -(height / 2 + d / 2 + 20)], 'clamp') }] }));
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      <Animated.View style={[{ position: 'absolute', width: d, height: d, left: (width - d) / 2, top: (height - d) / 2 }, lift]}>
        {RINGS.map((c, i) => <Ring key={c} p={p} i={i} color={c} />)}
      </Animated.View>
    </View>
  );
}
function Ring({ p, i, color }: CoverProps & { i: number; color: string }) {
  const style = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(p.value, [i * 0.13, 0.61 + i * 0.13], [0, 1], 'clamp') }] }));
  return <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: 9999, backgroundColor: color }, style]} />;
}
