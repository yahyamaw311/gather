import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useLoop } from '@/core/ui/motion';
import type { CoverProps } from '@/core/ui/Stage';
import type { CardProps } from '../types';
import { T } from './theme';

/** La signature : le loup qui hurle sur son rocher, devant la lune. */
export const HowlingWolf = memo(function HowlingWolf({ width, color = '#070B1E' }: { width: number; color?: string }) {
  return (
    <Svg width={width} height={width * 0.86} viewBox="0 0 300 258">
      <Path d="M0 258L18 214L62 200L96 176L150 170L214 182L262 206L300 258Z" fill={color} />
      <Path
        d="M94 184C84 150 92 122 112 104C124 92 132 82 136 66L128 60L142 52L150 28L158 46L190 16L198 20L178 50L190 52L180 62C174 76 170 88 172 104C174 124 172 142 176 156L186 178H168L160 150L150 178H134L138 150C132 156 126 160 122 166L124 184ZM96 176C70 180 46 172 38 148C36 140 44 136 48 144C56 158 74 162 92 156Z"
        fill={color}
      />
      <Path d="M164 40Q170 36 172 40Q168 44 164 40Z" fill={T.ember} />
      <Path d="M112 104C124 92 132 82 136 66M172 104C170 88 174 76 180 62" stroke="#5B73B0" strokeWidth={2} opacity={0.5} fill="none" />
    </Svg>
  );
});

/** Affiche du hub. */
export function Card({ width, height, animate }: CardProps) {
  const mist = useLoop(6200, { active: animate, rest: 0.5 });
  const bank = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(mist.value, [0, 1], [-width * 0.18, width * 0.12]) }] }));
  const glow = useAnimatedStyle(() => ({ opacity: interpolate(mist.value, [0, 1], [0.75, 1]) }));
  return (
    <View style={{ width, height, overflow: 'hidden', backgroundColor: T.night }}>
      <Svg width={width} height={height} viewBox="0 0 200 284" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id="vb-c-ciel" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#0A0F2A" /><Stop offset="0.6" stopColor="#2A3A72" /><Stop offset="1" stopColor="#6478AE" /></LinearGradient>
        </Defs>
        <Rect width={200} height={284} fill="url(#vb-c-ciel)" />
        <G fill={T.moon}>{[[22, 30], [48, 62], [166, 28], [182, 74], [30, 104], [92, 18], [150, 130]].map(([x, y]) => <Circle key={x} cx={x} cy={y} r={1.4} opacity={0.8} />)}</G>
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, glow]}>
        <Svg width={width} height={height} viewBox="0 0 200 284" preserveAspectRatio="xMidYMid slice">
          <Defs><RadialGradient id="vb-c-lune" cx="50%" cy="50%" r="50%"><Stop offset="0.6" stopColor={T.moon} stopOpacity={0.5} /><Stop offset="1" stopColor={T.moon} stopOpacity={0} /></RadialGradient></Defs>
          <Circle cx={106} cy={92} r={84} fill="url(#vb-c-lune)" /><Circle cx={106} cy={92} r={54} fill={T.moon} />
          <G fill="#DCC48E" opacity={0.6}><Circle cx={86} cy={74} r={9} /><Circle cx={124} cy={112} r={12} /><Circle cx={82} cy={112} r={6} /></G>
        </Svg>
      </Animated.View>
      <View style={{ position: 'absolute', left: width * 0.06, top: height * 0.24 }}><HowlingWolf width={width * 0.86} /></View>
      <Animated.View style={[{ position: 'absolute', left: -width * 0.2, width: width * 1.4, top: height * 0.5, height: height * 0.24 }, bank]}>
        <Svg width="100%" height="100%" viewBox="0 0 280 70" preserveAspectRatio="none">
          <Defs><RadialGradient id="vb-c-brume" cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor="#C3D0EC" stopOpacity={0.7} /><Stop offset="1" stopColor="#C3D0EC" stopOpacity={0} /></RadialGradient></Defs>
          <Ellipse cx={80} cy={38} rx={90} ry={26} fill="url(#vb-c-brume)" /><Ellipse cx={190} cy={30} rx={96} ry={28} fill="url(#vb-c-brume)" />
        </Svg>
      </Animated.View>
      <Svg width={width} height={height} viewBox="0 0 200 284" preserveAspectRatio="xMidYMax slice" style={StyleSheet.absoluteFill}>
        <Path d="M0 284V206L10 176L20 206L30 162L42 204L54 178L66 210L82 190L98 214L114 188L128 212L142 172L154 206L168 158L180 202L190 178L200 204V284Z" fill="#060A1A" />
        <Path d="M0 284V236Q50 214 100 232T200 228V284Z" fill="#03050E" />
      </Svg>
    </View>
  );
}

/** Transition : des bancs de brume se referment, puis se déchirent. */
export function MistCover({ p }: CoverProps) {
  const veil = useAnimatedStyle(() => {
    const v = p.value <= 1 ? p.value : 2 - p.value;
    return { opacity: Math.min(1, v * v * 1.08) };
  });
  const left = useAnimatedStyle(() => ({ opacity: Math.min(1, (p.value <= 1 ? p.value : 2 - p.value) * 2), transform: [{ translateX: `${interpolate(p.value, [0, 1, 2], [-90, 0, 40])}%` }] }));
  const right = useAnimatedStyle(() => ({ opacity: Math.min(1, (p.value <= 1 ? p.value : 2 - p.value) * 2), transform: [{ translateX: `${interpolate(p.value, [0, 1, 2], [90, 0, -40])}%` }] }));
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      <Animated.View style={[StyleSheet.absoluteFill, left]}><Bank id="vb-m1" flip={false} /></Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, right]}><Bank id="vb-m2" flip /></Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#8495BC' }, veil]} />
    </View>
  );
}
const Bank = memo(function Bank({ id, flip }: { id: string; flip: boolean }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 200 400" preserveAspectRatio="none">
      <Defs><RadialGradient id={id} cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor="#B4C2E2" stopOpacity={0.95} /><Stop offset="0.6" stopColor="#8FA2CB" stopOpacity={0.6} /><Stop offset="1" stopColor="#8FA2CB" stopOpacity={0} /></RadialGradient></Defs>
      {[40, 120, 200, 280, 360].map((y, i) => <Ellipse key={y} cx={(i % 2 === 0) === flip ? 130 : 70} cy={y} rx={130} ry={62} fill={`url(#${id})`} />)}
    </Svg>
  );
});

/** Flamme de bougie, seule lumière pendant l'attente d'un rôle. */
export function Candle({ size, lit = true }: { size: number; lit?: boolean }) {
  const t = useLoop(900, { active: lit, rest: 0.5 });
  const flame = useAnimatedStyle(() => ({ transform: [{ scaleY: 0.92 + t.value * 0.14 }, { scaleX: 1.04 - t.value * 0.08 }, { rotate: `${(t.value - 0.5) * 5}deg` }], opacity: 0.86 + t.value * 0.14 }));
  return (
    <View style={{ width: size, height: size * 1.5 }}>
      <Svg width={size} height={size * 1.5} viewBox="0 0 100 150" style={StyleSheet.absoluteFill}>
        <Defs><RadialGradient id="vb-lueur" cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor="#FFC163" stopOpacity={0.5} /><Stop offset="1" stopColor="#FFC163" stopOpacity={0} /></RadialGradient></Defs>
        {lit ? <Circle cx={50} cy={48} r={50} fill="url(#vb-lueur)" /> : null}
        <Path d="M36 76Q50 68 64 76V132H36Z" fill="#E9DCC0" /><Path d="M36 78Q40 96 44 84Q48 104 54 86Q58 92 64 80V76Q50 68 36 76Z" fill="#FFF6E2" /><Path d="M50 74V64" stroke="#2A1C14" strokeWidth={3} />
        <Path d="M18 132H82Q78 146 50 146T18 132Z" fill={T.gold} />
        {lit ? null : <Path d="M50 60Q42 48 52 38T50 16" stroke="#C6CDDD" strokeWidth={3} opacity={0.6} fill="none" strokeLinecap="round" />}
      </Svg>
      {lit ? (
        <Animated.View style={[{ position: 'absolute', left: size * 0.36, top: size * 0.24, width: size * 0.28, height: size * 0.44, transformOrigin: 'bottom' }, flame]}>
          <Svg width="100%" height="100%" viewBox="0 0 28 44"><Path d="M14 0Q28 20 22 33Q14 44 6 33Q0 20 14 0Z" fill="#FFB347" /><Path d="M14 16Q20 28 17 36Q14 40 11 36Q8 28 14 16Z" fill="#FFF3C9" /></Svg>
        </Animated.View>
      ) : null}
    </View>
  );
}

/** Balance loups / village affichée pendant la préparation. */
export const Scales = memo(function Scales({ width, tilt }: { width: number; tilt: number }) {
  return (
    <Svg width={width} height={width * 0.6} viewBox="0 0 150 90">
      <Path d="M75 14V78M52 82H98" stroke={T.gold} strokeWidth={6} strokeLinecap="round" /><Circle cx={75} cy={14} r={7} fill={T.gold} />
      <G transform={`rotate(${tilt} 75 18)`}>
        <Path d="M22 20H128" stroke={T.gold} strokeWidth={5} strokeLinecap="round" />
        <Path d="M22 20L8 52M22 20L36 52M128 20L114 52M128 20L142 52" stroke={T.moon} strokeWidth={1.6} />
        <Path d="M4 52H40Q36 66 22 66T4 52Z" fill={T.blood} /><Path d="M110 52H146Q142 66 128 66T110 52Z" fill="#4B7A3A" />
        <Path d="M12 50L14 34L20 42H26L32 34L33 50Z" fill="#3A2C38" /><Path d="M116 51V40L128 30L140 40V51Z" fill="#E3C79B" /><Rect x={125} y={42} width={6} height={9} fill="#8A4632" />
      </G>
    </Svg>
  );
});
