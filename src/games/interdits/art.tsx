import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { ArtSlot } from '@/core/ui/ArtSlot';
import { useLoop } from '@/core/ui/motion';
import type { CoverProps } from '@/core/ui/Stage';
import { Txt } from '@/core/ui/Txt';
import { useScreen } from '@/core/ui/useScreen';
import type { CardProps } from '../types';
import { T } from './theme';

/** Trame de points d'imprimerie, dont la taille décroît depuis un coin. Un seul tracé pour rester léger. */
function dots(width: number, height: number, gap: number, corner: 'haut' | 'bas'): string {
  let d = '';
  const far = Math.hypot(width, height) * 0.72;
  for (let row = 0, y = 0; y < height + gap; row++, y += gap * 0.5) {
    for (let x = row % 2 ? gap / 2 : 0; x < width + gap; x += gap) {
      const r = gap * 0.36 * (1 - Math.hypot(x, corner === 'haut' ? y : height - y) / far);
      if (r > 0.7) d += `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0`;
    }
  }
  return d;
}
export const Halftone = memo(function Halftone({ width, height, color, back, corner = 'bas', gap = 18 }: { width: number; height: number; color: string; back: string; corner?: 'haut' | 'bas'; gap?: number }) {
  return (
    <View style={{ ...StyleSheet.absoluteFill, zIndex: -1, backgroundColor: back, overflow: 'hidden' }}>
      <Svg width={width} height={height}><Path d={dots(width, height, gap, corner)} fill={color} /></Svg>
    </View>
  );
});

function star(points: number, inner: number, wobble: number): string {
  return Array.from({ length: points * 2 }, (_, i) => {
    const r = i % 2 ? inner : 100 - ((i * 7) % 5) * wobble;
    const a = (i * Math.PI) / points - Math.PI / 2;
    return `${i ? 'L' : 'M'}${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
  }).join('') + 'Z';
}
const STAR = star(14, 66, 5);
/** Éclat d'onomatopée. */
export const Burst = memo(function Burst({ width, height, fill = T.yellow, second = T.red }: { width: number; height: number; fill?: string; second?: string }) {
  return (
    <Svg width={width} height={height} viewBox="-106 -106 212 212" preserveAspectRatio="none">
      <Path d={STAR} fill={T.ink} transform="translate(5 6)" /><Path d={STAR} fill={second} stroke={T.ink} strokeWidth={4} strokeLinejoin="round" /><Path d={STAR} fill={fill} stroke={T.ink} strokeWidth={3} strokeLinejoin="round" transform="rotate(9) scale(0.82)" />
    </Svg>
  );
});

/** Le héros : un buzzer avec un visage. `press` (0 à 1) l'écrase. */
export function Buzzer({ size, press, mood = 'fier' }: { size: number; press?: SharedValue<number>; mood?: 'fier' | 'crie' }) {
  const squash = useAnimatedStyle(() => {
    const p = press ? press.value : 0;
    return { transform: [{ translateY: size * 0.12 * p }, { scaleY: 1 - 0.3 * p }, { scaleX: 1 + 0.08 * p }] };
  });
  return (
    <Animated.View style={[{ width: size, height: size * 0.84 }, squash]}>
      <ArtSlot slot="interdits.heros" fit="contain" zoom={1.2} style={StyleSheet.absoluteFill}>
        <Svg width={size} height={size * 0.84} viewBox="0 0 200 168">
          <Path d="M12 118H188L178 160H22Z" fill={T.yellow} stroke={T.ink} strokeWidth={7} strokeLinejoin="round" /><Path d="M38 122L30 157H52L60 122ZM84 122L80 157H102L106 122ZM130 122V157H152L154 122Z" fill={T.ink} />
          <Ellipse cx={100} cy={118} rx={86} ry={15} fill="#8E0D13" stroke={T.ink} strokeWidth={7} />
          <Path d="M22 112Q20 14 100 12T178 112Q140 128 100 128T22 112Z" fill={T.red} stroke={T.ink} strokeWidth={7} /><Path d="M42 62Q52 34 80 27" stroke="#fff" strokeWidth={9} strokeLinecap="round" fill="none" />
          <Ellipse cx={76} cy={66} rx={17} ry={21} fill="#fff" stroke={T.ink} strokeWidth={5} /><Ellipse cx={124} cy={66} rx={17} ry={21} fill="#fff" stroke={T.ink} strokeWidth={5} /><Circle cx={80} cy={70} r={8} fill={T.ink} /><Circle cx={120} cy={70} r={8} fill={T.ink} /><Path d="M54 42L92 52M146 42L108 52" stroke={T.ink} strokeWidth={8} strokeLinecap="round" />
          {mood === 'crie' ? <Path d="M72 96Q100 86 128 96Q126 122 100 122T72 96Z" fill={T.ink} /> : <Path d="M68 94Q100 118 132 94Q126 114 100 115T68 94Z" fill="#fff" stroke={T.ink} strokeWidth={5} strokeLinejoin="round" />}
        </Svg>
      </ArtSlot>
    </Animated.View>
  );
}

export function Card({ width, height, animate }: CardProps) {
  const t = useLoop(700, { active: animate });
  const hop = useAnimatedStyle(() => ({ transform: [{ scaleY: interpolate(t.value, [0, 1], [1, 0.93]) }, { scaleX: interpolate(t.value, [0, 1], [1, 1.03]) }] }));
  return (
    <View style={{ width, height, overflow: 'hidden', backgroundColor: T.cyan }}>
      <Halftone width={width} height={height} color="#0090D0" back={T.cyan} gap={13} />
      <View style={{ position: 'absolute', left: -width * 0.06, top: height * 0.02 }}><Burst width={width * 1.12} height={height * 0.72} /></View>
      <Animated.View style={[{ position: 'absolute', left: width * 0.16, top: height * 0.2, transformOrigin: 'bottom' }, hop]}><Buzzer size={width * 0.68} /></Animated.View>
    </View>
  );
}

/** Bord en dents de scie entre les deux moitiés de la case. */
function teeth(width: number, up: boolean): string {
  const n = 7;
  const w = width / n;
  let d = 'M0 0';
  for (let i = 0; i < n; i++) d += `L${(i + 0.5) * w} ${i % 2 ? 44 : 26}L${(i + 1) * w} 0`;
  return up ? `${d}V0H0Z` : d;
}
/** Transition : la case claque en deux morceaux, avec un éclat au centre. */
export function SlamCover({ p }: CoverProps) {
  const { width, height } = useScreen();
  const half = height / 2 + 2;
  const top = useAnimatedStyle(() => ({ transform: [{ translateY: interpolate(p.value, [0, 0.8, 1.15, 2], [-half - 50, 0, 0, -half - 50], 'clamp') }] }));
  const bottom = useAnimatedStyle(() => ({ transform: [{ translateY: interpolate(p.value, [0, 0.8, 1.15, 2], [half + 10, 0, 0, half + 10], 'clamp') }] }));
  const pop = useAnimatedStyle(() => ({ opacity: p.value > 0.68 && p.value < 1.34 ? 1 : 0, transform: [{ rotate: '-8deg' }, { scale: interpolate(p.value, [0.68, 0.92, 1.1, 1.34], [0.4, 1.08, 1, 0.3], 'clamp') }] }));
  const w = Math.min(width * 0.86, 420);
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }]}>
      <Animated.View style={[{ position: 'absolute', left: 0, bottom: 0, width, height: half, backgroundColor: '#D6007F' }, bottom]} />
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width, height: half, backgroundColor: T.cyan }, top]}>
        <Svg width={width} height={48} style={{ position: 'absolute', top: half - 2 }}><Path d={teeth(width, false)} fill={T.cyan} stroke={T.ink} strokeWidth={6} strokeLinejoin="round" /></Svg>
      </Animated.View>
      <Animated.View style={[{ width: w, height: w * 0.7, alignItems: 'center', justifyContent: 'center' }, pop]}>
        <View style={StyleSheet.absoluteFill}><Burst width={w} height={w * 0.7} /></View>
        <Txt maxFontSizeMultiplier={1} style={{ fontFamily: T.title, fontSize: w * 0.24, color: T.ink }}>VLAN !</Txt>
      </Animated.View>
    </View>
  );
}

/** La mèche : elle raccourcit avec le temps, l'étincelle au bout. */
export const Fuse = memo(function Fuse({ width, part }: { width: number; part: number }) {
  const x = 46 + (width - 62) * Math.max(0, part);
  return (
    <Svg width={width} height={44}>
      <Path d={`M34 22Q${34 + (x - 34) * 0.33} 8 ${34 + (x - 34) * 0.66} 24T${x} 22`} stroke={T.ink} strokeWidth={9} fill="none" strokeLinecap="round" /><Path d={`M34 22Q${34 + (x - 34) * 0.33} 8 ${34 + (x - 34) * 0.66} 24T${x} 22`} stroke="#D8B26A" strokeWidth={4} fill="none" strokeDasharray="7 4" />
      <Circle cx={21} cy={24} r={18} fill={T.ink} /><Rect x={30} y={14} width={10} height={14} rx={2} fill={T.ink} /><Circle cx={15} cy={18} r={4} fill="#fff" />
      <G transform={`translate(${x} 22) scale(0.17)`}><Path d={STAR} fill={T.red} stroke={T.ink} strokeWidth={14} /><Path d={STAR} fill={T.yellow} transform="scale(0.6)" /></G>
    </Svg>
  );
});
