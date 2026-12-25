import { memo, useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from 'react-native-svg';

import { useFollow, useLoop } from '@/core/ui/motion';
import type { CoverProps } from '@/core/ui/Stage';
import { useScreen } from '@/core/ui/useScreen';
import type { CardProps } from '../types';
import { T } from './theme';

const LAND = 'M-40 60Q40 10 90 60Q120 100 70 130Q90 180 40 210Q-20 200 -40 150ZM250 -20Q360 -30 440 40V190Q370 210 330 160Q260 150 270 90Q230 50 250 -20ZM150 300Q220 260 260 320Q330 330 300 400Q240 450 190 400Q120 380 150 300ZM-40 420Q60 400 80 480Q140 520 90 600Q20 640 -40 600ZM300 500Q380 460 440 520V680Q360 700 330 640Q270 580 300 500ZM120 660Q200 630 230 700Q200 780 110 760Q70 700 120 660Z';

/** La carte marine : le fond de tous les écrans, sur deux plans qui dérivent. */
export const Chart = memo(function Chart() {
  const { width, height } = useScreen();
  const t = useLoop(26000);
  const drift = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(t.value, [0, 1], [-14, 14]) }, { translateY: interpolate(t.value, [0, 1], [8, -8]) }] }));
  const W = width + 60;
  const H = height + 60;
  return (
    <View style={{ ...StyleSheet.absoluteFill, zIndex: -1, backgroundColor: T.sea, overflow: 'hidden' }}>
      <Svg width={width} height={height} viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
        <G stroke={T.seaDeep} strokeWidth={1.6} fill="none">{[-160, -80, 0, 80, 160].map((k) => <Path key={k} d={`M200 -40Q${200 + k * 2.4} 400 200 840`} />)}{[80, 200, 320, 440, 560, 680].map((y) => <Path key={y} d={`M-20 ${y}Q200 ${y + 46} 420 ${y}`} />)}</G>
      </Svg>
      <Animated.View style={[{ position: 'absolute', left: -30, top: -30, width: W, height: H }, drift]}>
        <Svg width={W} height={H} viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
          <Path d={LAND} fill="none" stroke="#A9D4CF" strokeWidth={26} strokeLinejoin="round" /><Path d={LAND} fill={T.sand} stroke="#CDAE72" strokeWidth={2.6} strokeLinejoin="round" />
          <Path d="M40 100Q180 40 320 90Q360 240 230 350Q60 420 40 530Q160 620 360 590" fill="none" stroke={T.coral} strokeOpacity={0.42} strokeWidth={3} strokeDasharray="3 9" strokeLinecap="round" />
          {[[40, 100], [320, 90], [230, 350], [40, 530], [360, 590]].map(([x, y]) => <G key={`${x}${y}`}><Circle cx={x} cy={y} r={7} fill={T.coral} /><Circle cx={x} cy={y} r={2.8} fill={T.paper} /></G>)}
          <G transform="translate(330 740)"><Circle r={34} fill={T.paper} stroke={T.navy} strokeWidth={2} /><Path d="M0 -30L7 0H-7Z" fill={T.coral} /><Path d="M0 30L7 0H-7Z" fill={T.navy} /><Path d="M-24 0H24" stroke={T.navy} strokeWidth={2} /></G>
        </Svg>
      </Animated.View>
    </View>
  );
});

export const Plane = memo(function Plane({ size, color = T.navy }: { size: number; color?: string }) {
  return <Svg width={size} height={size} viewBox="0 0 64 64"><Path d="M60 32Q60 27 50 27H40L24 6H16L25 27H13L7 19H2L5 32L2 45H7L13 37H25L16 58H24L40 37H50Q60 37 60 32Z" fill={color} stroke={T.paper} strokeWidth={2.4} strokeLinejoin="round" /></Svg>;
});

/** Le globe de l'écran-titre, avec un avion en orbite. */
export function Globe({ size, active = true }: { size: number; active?: boolean }) {
  const id = useId();
  const t = useLoop(9000, { yoyo: false, active, rest: 0.88 });
  const orbit = useAnimatedStyle(() => ({ transform: [{ rotate: `${t.value * 360}deg` }] }));
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        <Defs><ClipPath id={id}><Circle cx={100} cy={100} r={72} /></ClipPath></Defs>
        <Circle cx={100} cy={100} r={90} fill="none" stroke={T.coral} strokeWidth={3} strokeDasharray="2 8" strokeLinecap="round" />
        <Circle cx={100} cy={100} r={72} fill="#3E93A6" /><G clipPath={`url(#${id})`}>
          <Path d="M20 60Q60 20 96 48Q110 70 84 86Q96 110 70 124Q40 116 34 90ZM124 20Q180 30 190 80Q170 100 150 84Q124 80 130 56ZM110 116Q150 104 164 130Q150 176 122 178Q100 150 110 116Z" fill={T.sand} />
          <G stroke={T.paper} strokeOpacity={0.45} strokeWidth={2} fill="none"><Path d="M100 28Q50 100 100 172M100 28Q150 100 100 172M100 28V172M28 100H172M38 64H162M38 136H162" /></G><Path d="M100 28A72 72 0 0 1 100 172A94 94 0 0 0 100 28Z" fill={T.navy} opacity={0.25} />
        </G>
        <Circle cx={100} cy={100} r={72} fill="none" stroke={T.navy} strokeWidth={5} />
        <Path d="M78 84Q78 58 102 58T126 82Q126 98 104 106V118" stroke={T.paper} strokeWidth={20} fill="none" strokeLinecap="round" /><Path d="M78 84Q78 58 102 58T126 82Q126 98 104 106V118" stroke={T.coral} strokeWidth={11} fill="none" strokeLinecap="round" /><Circle cx={104} cy={140} r={11} fill={T.paper} /><Circle cx={104} cy={140} r={7} fill={T.coral} />
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, orbit]}><View style={{ position: 'absolute', left: size / 2 - size * 0.1, top: -size * 0.05 }}><Plane size={size * 0.2} color={T.coral} /></View></Animated.View>
    </View>
  );
}

export function Card({ width, height, animate }: CardProps) {
  return (
    <View style={{ width, height, overflow: 'hidden', backgroundColor: T.sea }}>
      <Svg width={width} height={height} viewBox="0 0 200 284" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
        <G stroke={T.seaDeep} strokeWidth={1.6} fill="none">{[-90, -45, 0, 45, 90].map((k) => <Path key={k} d={`M100 -20Q${100 + k * 2} 142 100 304`} />)}<Path d="M-10 60Q100 84 210 60M-10 130Q100 154 210 130M-10 200Q100 224 210 200" /></G>
        <Path d="M-10 30Q40 0 60 40Q50 80 10 90ZM150 0Q210 0 220 70Q180 90 160 60ZM140 210Q200 190 220 240V300H130Q110 250 140 210Z" fill={T.sand} stroke="#CDAE72" strokeWidth={2} />
      </Svg>
      <View style={{ position: 'absolute', left: width * 0.08, top: height * 0.12 }}><Globe size={width * 0.84} active={animate} /></View>
    </View>
  );
}

/** Transition : un avion traverse l'écran et tire la mer derrière lui. */
export function PlaneCover({ p }: CoverProps) {
  const { width, height } = useScreen();
  const w = width + 120;
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(p.value, [0, 1, 2], [-w - 130, -60, width + 70]) }] }));
  const edge = `M0 0H40${Array.from({ length: Math.ceil(height / 80) }, (_, i) => `Q${i % 2 ? 0 : 44} ${i * 80 + 40} 22 ${i * 80 + 80}`).join('')}V${height}H0Z`;
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      <Animated.View style={[{ position: 'absolute', top: 0, left: 0, width: w, height, backgroundColor: '#3E93A6' }, move]}>
        <Svg width={w} height={height} viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice"><G stroke="#2A7488" strokeWidth={7} fill="none" strokeLinecap="round">{Array.from({ length: 24 }, (_, i) => <Path key={i} d={`M${(i * 137) % 360} ${20 + i * 33}q16 -12 32 0t32 0`} />)}</G></Svg>
        <Svg width={44} height={height} style={{ position: 'absolute', left: w - 22, top: 0 }}><Path d={edge} fill={T.paper} /></Svg>
        <View style={{ position: 'absolute', left: w - 8, top: height * 0.4 }}><Plane size={110} color={T.coral} /></View>
      </Animated.View>
    </View>
  );
}

/** Trajet du vol : l'avion avance sur un arc pointillé pendant que le temps file. */
export function Route({ width, part }: { width: number; part: number }) {
  const t = useFollow(part, 900, Easing.linear);
  const h = width * 0.34;
  const x0 = 24, x1 = width - 24, base = h - 16, rise = h * 2.5;
  const fly = useAnimatedStyle(() => {
    const u = t.value;
    const slope = Math.atan2(-rise * (1 - 2 * u), x1 - x0);
    return { transform: [{ translateX: x0 + (x1 - x0) * u - 22 }, { translateY: base - rise * u * (1 - u) - 22 }, { rotate: `${slope}rad` }] };
  });
  const arc = `M${x0} ${base}Q${width / 2} ${base - rise / 2} ${x1} ${base}`;
  return (
    <View style={{ width, height: h }}>
      <Svg width={width} height={h}><Path d={arc} stroke={T.navy} strokeWidth={3.4} strokeDasharray="2 9" strokeLinecap="round" fill="none" /><Circle cx={x0} cy={base} r={8} fill={T.forest} /><Circle cx={x1} cy={base} r={8} fill={T.coral} /><Rect x={x1 - 3} y={base - 3} width={6} height={6} fill={T.paper} /></Svg>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, fly]}><Plane size={44} /></Animated.View>
    </View>
  );
}
