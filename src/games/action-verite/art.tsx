import { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { ArtSlot } from '@/core/ui/ArtSlot';
import { useEnter, useLoop, useReduced } from '@/core/ui/motion';
import type { CoverProps } from '@/core/ui/Stage';
import { useScreen } from '@/core/ui/useScreen';
import type { CardProps } from '../types';
import type { Kind } from './logic/engine';
import { T } from './theme';

function mix(a: string, b: string, p: number): string {
  const n = (s: string, i: number) => parseInt(s.slice(i, i + 2), 16);
  return `#${[1, 3, 5].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * p).toString(16).padStart(2, '0')).join('')}`;
}

/** Guirlande guinguette : un câble qui pend et ses ampoules. */
function garland(w: number, y: number, sag: number, bulbs: number) {
  return { path: `M0 ${y}Q${w / 2} ${y + sag * 2} ${w} ${y}`, bulbs: Array.from({ length: bulbs }, (_, i) => { const t = (i + 0.5) / bulbs; return { x: w * t, y: y + sag * 4 * t * (1 - t) }; }) };
}
const BULBS = [T.gold, '#FF9A5C', '#FFE3A3', '#FF7C8E'];

/** Le toit : ciel qui passe du couchant à la nuit, ville, guirlandes, terrasse. `p` va de 0 (20 h) à 1 (minuit). */
export const Rooftop = memo(function Rooftop({ width: w, height: h, p, top = 74 }: { width: number; height: number; p: number; top?: number }) {
  const line = h * 0.56;
  const roof = h * 0.7;
  const lines = [garland(w, top, h * 0.035, 7), garland(w, top + h * 0.035, h * 0.05, 9)];
  const towers = Array.from({ length: 9 }, (_, i) => ({ x: (w * i) / 9 - 4, y: line + h * (0.05 - 0.034 * ((i * 5) % 4)), w: w / 9 + 9 }));
  return (
    <View style={{ ...StyleSheet.absoluteFill, zIndex: -1 }}>
      <Svg width={w} height={h}>
        <Defs>
          <LinearGradient id="soir" x1="0" x2="0" y1="0" y2="1"><Stop offset="0" stopColor={mix('#C62C54', '#1E0716', p)} /><Stop offset="0.45" stopColor={mix('#FF6A3C', '#4A1230', p)} /><Stop offset="0.75" stopColor={mix(T.gold, '#8E2B4A', p)} /></LinearGradient>
          <RadialGradient id="halo" cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor="#FFF0B8" stopOpacity={0.85 - 0.6 * p} /><Stop offset="1" stopColor="#FFC445" stopOpacity="0" /></RadialGradient>
          <LinearGradient id="toit" x1="0" x2="0" y1="0" y2="1"><Stop offset="0" stopColor={mix('#9C3247', '#4B1530', p)} /><Stop offset="1" stopColor={mix('#4A1129', '#220714', p)} /></LinearGradient>
        </Defs>
        <Rect width={w} height={h} fill="url(#soir)" />
        {p > 0.35 ? <G opacity={(p - 0.35) / 0.65}>{Array.from({ length: 26 }, (_, i) => <Circle key={i} cx={(i * 97) % w} cy={(i * 53) % (line * 0.8)} r={1 + (i % 3) * 0.7} fill="#FFE9C9" />)}</G> : null}
        <Circle cx={w * 0.5} cy={line - h * 0.02 + p * h * 0.2} r={w * 0.44} fill="url(#halo)" /><Circle cx={w * 0.5} cy={line - h * 0.02 + p * h * 0.2} r={w * 0.19} fill={mix('#FFF0B8', '#FF8A5C', p)} />
        {p > 0.55 ? <G opacity={(p - 0.55) / 0.45}><Circle cx={w * 0.8} cy={h * 0.24} r={w * 0.07} fill="#FFEFD0" /><Circle cx={w * 0.825} cy={h * 0.232} r={w * 0.058} fill={mix('#E8504C', '#2C0A1E', p)} /></G> : null}
        {towers.map((t, i) => (
          <G key={i}><Rect x={t.x} y={t.y} width={t.w} height={roof - t.y + 4} fill={mix(i % 2 ? '#8E2A4C' : '#74203F', i % 2 ? '#2E0A1E' : '#260817', p)} />
            {Array.from({ length: 6 }, (_, k) => ((i * 7 + k * 5) % 10) / 10 < 0.25 + p * 0.5 ? <Rect key={k} x={t.x + 8 + (k % 2) * (t.w * 0.38)} y={t.y + 9 + Math.floor(k / 2) * 16} width={6} height={8} rx={1} fill={T.gold} opacity={0.9} /> : null)}</G>
        ))}
        <Rect y={roof} width={w} height={h - roof} fill="url(#toit)" /><Rect y={roof - 6} width={w} height={9} fill={mix('#C2495A', '#66203D', p)} />
        <Path d={`M${w * 0.5} ${roof}V${h}M${w * 0.22} ${roof}L${-w * 0.1} ${h}M${w * 0.78} ${roof}L${w * 1.1} ${h}M0 ${h * 0.8}H${w}M0 ${h * 0.91}H${w}`} stroke="#000" strokeWidth={2} opacity={0.14} />
        {lines.map((l, k) => <G key={k}><Path d={l.path} stroke={T.ink} strokeWidth={2.4} fill="none" />{l.bulbs.map((b, i) => <G key={i}><Circle cx={b.x} cy={b.y + 9} r={13} fill={BULBS[(i + k) % 4]} opacity={0.16 + 0.2 * p} /><Circle cx={b.x} cy={b.y + 8} r={5.4} fill={BULBS[(i + k) % 4]} /></G>)}</G>)}
      </Svg>
    </View>
  );
});

/** La bouteille, goulot vers le haut. */
export const Bottle = memo(function Bottle({ length }: { length: number }) {
  const w = length * 0.34;
  // L'image est carrée : à cette échelle, la bouteille garde la longueur demandée et tourne autour de son centre.
  return (
    <ArtSlot slot="action-verite.bouteille" fit="contain" zoom={3.3} style={{ width: w, height: length }}>
      <Svg width={w} height={length} viewBox="0 0 68 200">
        <Defs>
          <LinearGradient id="verre" x1="0" x2="1" y1="0" y2="0"><Stop offset="0" stopColor="#5B0F38" /><Stop offset="0.35" stopColor="#A62A5F" /><Stop offset="1" stopColor="#4A0A2C" /></LinearGradient>
          <ClipPath id="flacon"><Path d="M25 14H43V58Q43 74 54 84Q62 92 62 106V184Q62 196 50 196H18Q6 196 6 184V106Q6 92 14 84Q25 74 25 58Z" /></ClipPath>
        </Defs>
        <Path d="M25 14H43V58Q43 74 54 84Q62 92 62 106V184Q62 196 50 196H18Q6 196 6 184V106Q6 92 14 84Q25 74 25 58Z" fill="url(#verre)" stroke={T.ink} strokeWidth={3} />
        <G clipPath="url(#flacon)"><Rect x={0} y={112} width={68} height={56} fill={T.cream} /><Rect x={0} y={112} width={68} height={5} fill={T.orange} /><Rect x={0} y={163} width={68} height={5} fill={T.orange} /><Circle cx={34} cy={140} r={16} fill={T.night} /><Circle cx={39} cy={136} r={13} fill={T.cream} /><Path d="M14 96V188" stroke="#fff" strokeWidth={5} opacity={0.35} strokeLinecap="round" /></G>
        <Path d="M29 26V56" stroke="#fff" strokeWidth={3.4} opacity={0.45} strokeLinecap="round" /><Rect x={21} y={4} width={26} height={16} rx={5} fill={T.gold} stroke={T.ink} strokeWidth={3} />
      </Svg>
    </ArtSlot>
  );
});

/** Table ronde, vue de dessus. */
export const Table = memo(function Table({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="-100 -100 200 200">
      <Circle cx={2} cy={5} r={95} fill="#000" opacity={0.25} /><Circle r={95} fill={T.orange} /><Circle r={88} fill={T.cream} /><Circle r={72} fill="none" stroke={T.gold} strokeWidth={9} /><Circle r={52} fill="#FFD9AE" />
      {Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI) / 12; return <Circle key={i} cx={80.5 * Math.sin(a)} cy={80.5 * Math.cos(a)} r={2.6} fill={i % 2 ? T.rose : T.orange} />; })}
    </Svg>
  );
});

/** Lampion en papier, pour le tirage au hasard. */
export const Lantern = memo(function Lantern({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Circle cx={50} cy={50} r={49} fill={T.gold} opacity={0.35} /><Ellipse cx={50} cy={50} rx={36} ry={33} fill={T.rose} stroke={T.ink} strokeWidth={3} /><Ellipse cx={50} cy={50} rx={22} ry={33} fill="#FF7A6B" stroke={T.ink} strokeWidth={1.6} /><Ellipse cx={50} cy={50} rx={8} ry={33} fill={T.gold} stroke={T.ink} strokeWidth={1.6} /><Rect x={34} y={13} width={32} height={8} rx={3} fill={T.ink} /><Rect x={34} y={79} width={32} height={8} rx={3} fill={T.ink} />
    </Svg>
  );
});

export const KindIcon = memo(function KindIcon({ kind, size, color }: { kind: Kind; size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60">
      {kind === 'action' ? <Path d="M34 3L10 34H27L22 57L50 23H32Z" fill={color} strokeLinejoin="round" stroke={color} strokeWidth={3} /> : <><Path d="M5 10Q5 5 10 5H50Q55 5 55 10V37Q55 42 50 42H31L18 55V42H10Q5 42 5 37Z" fill={color} /><Path d="M30 34Q17 25 19 18Q23 11 30 18Q37 11 41 18Q43 25 30 34Z" fill={T.rose} /></>}
    </Svg>
  );
});

/** Sous-verre à bord festonné : le support des cartes. */
export const Coaster = memo(function Coaster({ size, color, rim }: { size: number; color: string; rim: string }) {
  const d = useMemo(() => {
    const n = 28;
    const at = (a: number, r: number) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
    return `M${at(0, 95)}${Array.from({ length: n }, (_, i) => `Q${at(((i + 0.5) * 2 * Math.PI) / n, 104)} ${at(((i + 1) * 2 * Math.PI) / n, 95)}`).join('')}Z`;
  }, []);
  return <Svg width={size} height={size} viewBox="-104 -104 208 208"><Path d={d} fill="#000" opacity={0.25} transform="translate(2 5)" /><Path d={d} fill={rim} /><Circle r={88} fill={color} /><Circle r={83} fill="none" stroke={rim} strokeWidth={1.6} strokeDasharray="1.5 4" strokeLinecap="round" /></Svg>;
});

function Piece({ i, t, width, height }: { i: number; t: SharedValue<number>; width: number; height: number }) {
  const x = ((i * 61) % 100) / 100;
  const delay = ((i * 37) % 100) / 100;
  const size = 8 + (i % 4) * 3;
  const style = useAnimatedStyle(() => {
    const k = (t.value + delay) % 1;
    return { opacity: k < 0.04 ? 0 : 1, transform: [{ translateX: width * x + Math.sin(k * 9 + i) * 22 }, { translateY: k * (height + 60) - 40 }, { rotate: `${k * 700 + i * 40}deg` }, { scaleX: Math.cos(k * 20 + i) }] };
  });
  return <Animated.View style={[{ position: 'absolute', width: size, height: i % 3 ? size : size * 1.8, borderRadius: i % 3 ? size : 3, backgroundColor: [T.gold, T.rose, T.cream, T.orange, '#FF9AB0'][i % 5] }, style]} />;
}
/** Pluie de confettis. Absente quand les animations sont réduites. */
export function Confetti({ count = 26 }: { count?: number }) {
  const { width, height } = useScreen();
  const reduced = useReduced();
  const t = useLoop(5200, { yoyo: false });
  if (reduced) return null;
  return <View style={{ ...StyleSheet.absoluteFill, pointerEvents: 'none', overflow: 'hidden' }}>{Array.from({ length: count }, (_, i) => <Piece key={i} i={i} t={t} width={width} height={height} />)}</View>;
}

export function Card({ width, height, animate }: CardProps) {
  const t = useLoop(7000, { active: animate, yoyo: false });
  const turn = useAnimatedStyle(() => ({ transform: [{ rotate: `${38 + 360 * t.value}deg` }] }));
  const s = width * 0.76;
  return (
    <View style={{ width, height, overflow: 'hidden', backgroundColor: T.night }}>
      <Rooftop width={width} height={height} p={0.18} top={10} />
      <View style={{ position: 'absolute', left: (width - s) / 2, top: height * 0.14, width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
        <View style={StyleSheet.absoluteFill}><Table size={s} /></View><Animated.View style={turn}><Bottle length={s * 0.72} /></Animated.View>
      </View>
    </View>
  );
}

const IRIS = [T.night, T.rose, T.orange, T.gold];
function Ring({ p, i, size }: CoverProps & { i: number; size: number }) {
  const style = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(p.value, [i * 0.13, 0.6 + i * 0.13, 1, 1.05 + (3 - i) * 0.12, 1.62 + (3 - i) * 0.12], [0, 1, 1, 1, 0], 'clamp') }] }));
  return <Animated.View style={[{ position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: IRIS[i] }, style]} />;
}
/** Transition : iris de lumière chaude. */
export function IrisCover({ p }: CoverProps) {
  const { width, height } = useScreen();
  const size = Math.ceil(Math.hypot(width, height)) + 8;
  return <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }]}>{IRIS.map((c, i) => <Ring key={c} p={p} i={i} size={size} />)}</View>;
}

/** Cadran de minuit : les deux aiguilles se rejoignent. */
export function MidnightClock({ size }: { size: number }) {
  const t = useEnter(1500);
  const hour = useAnimatedStyle(() => ({ transform: [{ rotate: `${interpolate(t.value, [0, 1], [-60, 0])}deg` }] }));
  const minute = useAnimatedStyle(() => ({ transform: [{ rotate: `${interpolate(t.value, [0, 1], [-720, 0])}deg` }] }));
  const hand = (w: number, l: number) => ({ position: 'absolute' as const, left: size / 2 - w / 2, top: size / 2 - l, width: w, height: l, borderRadius: w, backgroundColor: T.ink, transformOrigin: 'bottom' as const });
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="-50 -50 100 100"><Circle r={49} fill={T.gold} /><Circle r={43} fill={T.cream} />{Array.from({ length: 12 }, (_, i) => <Circle key={i} cx={36 * Math.sin((i * Math.PI) / 6)} cy={-36 * Math.cos((i * Math.PI) / 6)} r={i % 3 ? 1.8 : 3.4} fill={i ? T.rose : T.ink} />)}</Svg>
      <Animated.View style={[hand(size * 0.07, size * 0.24), hour]} /><Animated.View style={[hand(size * 0.045, size * 0.34), minute]} /><View style={{ position: 'absolute', left: size * 0.455, top: size * 0.455, width: size * 0.09, height: size * 0.09, borderRadius: size, backgroundColor: T.rose }} />
    </View>
  );
}
