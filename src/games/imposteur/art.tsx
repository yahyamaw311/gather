import { memo, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { useLoop } from '@/core/ui/motion';
import type { CoverProps } from '@/core/ui/Stage';
import type { CardProps } from '../types';
import { T } from './theme';

/** Le mur gradué de la salle d'identification. */
export const LineupWall = memo(function LineupWall({ width, height, floor = 0.8 }: { width: number; height: number; floor?: number }) {
  const lines = 9;
  const step = (height * floor) / lines;
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="ff-mur" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#14050A" />
          <Stop offset="0.55" stopColor="#2C0911" />
          <Stop offset="1" stopColor="#12040A" />
        </LinearGradient>
        <RadialGradient id="ff-halo" cx="50%" cy="28%" r="62%">
          <Stop offset="0" stopColor={T.neon} stopOpacity={0.34} />
          <Stop offset="0.6" stopColor={T.neon} stopOpacity={0.07} />
          <Stop offset="1" stopColor={T.neon} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width={width} height={height} fill="url(#ff-mur)" />
      {Array.from({ length: lines }, (_, i) => {
        const y = step * (i + 0.7);
        return (
          <G key={i}>
            <Line x1={0} x2={width} y1={y} y2={y} stroke={T.white} strokeOpacity={i % 2 ? 0.07 : 0.15} strokeWidth={i % 2 ? 1 : 2} />
            <SvgText x={9} y={y - 5} fill={T.white} fillOpacity={0.32} fontSize={13} fontFamily={T.head}>{`${200 - i * 10}`}</SvgText>
            <SvgText x={width - 9} y={y - 5} textAnchor="end" fill={T.white} fillOpacity={0.32} fontSize={13} fontFamily={T.head}>{`${200 - i * 10}`}</SvgText>
          </G>
        );
      })}
      <Rect width={width} height={height} fill="url(#ff-halo)" />
      <Polygon points={`0,${height * floor} ${width},${height * floor} ${width},${height} 0,${height}`} fill="#080204" />
      <Rect x={0} y={height * floor} width={width} height={3} fill={T.blood} />
      {[0.12, 0.34, 0.56, 0.78].map((x) => (
        <Polygon
          key={x}
          points={`${width * x},${height * floor + 3} ${width * (x + 0.05)},${height * floor + 3} ${width * (x + (x - 0.5) * 0.35 + 0.04)},${height} ${width * (x + (x - 0.5) * 0.35 - 0.05)},${height}`}
          fill={T.white}
          opacity={0.035}
        />
      ))}
    </Svg>
  );
});

/** La signature : une silhouette souriante qui tient un masque innocent. */
export const MaskMan = memo(function MaskMan({ size }: { size: number }) {
  return (
    <Svg width={size} height={size * 1.15} viewBox="0 0 200 230">
      <Defs>
        <LinearGradient id="ff-corps" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#3B0A14" />
          <Stop offset="1" stopColor="#0C0305" />
        </LinearGradient>
      </Defs>
      <Path d="M20 230C20 176 44 152 78 144L88 128H118L128 144C162 152 182 176 182 230Z" fill="url(#ff-corps)" />
      <Path d="M78 144L102 180L128 144L118 134H88Z" fill="#F6ECEA" opacity={0.92} />
      <Path d="M97 160h10l6 40-11 14-11-14Z" fill={T.neon} />
      <Path d="M60 82C60 46 78 28 103 28C130 28 146 48 146 82C146 116 128 140 103 140C78 140 60 116 60 82Z" fill="#160509" />
      <Path d="M52 62C58 26 78 10 104 10C132 10 150 26 154 62C140 50 122 46 103 46C84 46 66 50 52 62Z" fill="#23070E" />
      <Path d="M36 66C60 50 146 50 172 66C150 60 128 57 103 57C78 57 58 60 36 66Z" fill="#3B0A14" />
      <Path d="M78 82Q88 74 97 83Q87 88 78 82ZM109 83Q118 74 129 82Q119 88 109 83Z" fill={T.neon} />
      <Path d="M76 104Q103 132 132 104Q124 128 103 129Q83 128 76 104Z" fill={T.white} />
      <Path d="M86 111v11M95 114.5v13M104 115.5v13M113 114.5v12M121 110.5v11" stroke="#160509" strokeWidth={2} />
      {/* Le masque sage, tenu par un bâton */}
      <G transform="rotate(14 156 128)">
        <Path d="M152 150h8v72h-8Z" fill="#8A0E20" />
        <Path d="M124 104C124 84 188 84 188 104C188 134 172 156 156 156C140 156 124 134 124 104Z" fill="#F6ECEA" />
        <Path d="M134 112Q142 105 149 112M163 112Q170 105 178 112" stroke="#160509" strokeWidth={4} fill="none" strokeLinecap="round" />
        <Path d="M146 133Q156 141 166 133" stroke="#160509" strokeWidth={3.6} fill="none" strokeLinecap="round" />
        <Circle cx={136} cy={126} r={5} fill={T.pink} opacity={0.7} /><Circle cx={176} cy={126} r={5} fill={T.pink} opacity={0.7} />
      </G>
      <Path d="M138 196C146 186 164 184 172 194C178 204 172 216 160 216C148 216 134 208 138 196Z" fill="#23070E" />
    </Svg>
  );
});

/** Corps de suspect : la tête (avatar) est posée par-dessus. */
export const SuspectBody = memo(function SuspectBody({ width, lit, tone = 0 }: { width: number; lit: boolean; tone?: number }) {
  const cloth = [['#4B1520', '#2B0A12'], ['#3A2230', '#1E1119'], ['#54202A', '#30101A'], ['#33252B', '#1B1216']][tone % 4]!;
  return (
    <Svg width={width} height={width * 1.16} viewBox="0 0 100 116">
      <Path d="M8 116C6 62 14 40 34 34L42 28H58L66 34C86 40 94 62 92 116Z" fill={lit ? cloth[0] : '#170A0E'} />
      <Path d="M8 116C6 78 10 54 22 42L28 116ZM92 116C94 78 90 54 78 42L72 116Z" fill={lit ? cloth[1] : '#0F0609'} />
      <Path d="M40 30L50 46L60 30L56 26H44Z" fill={lit ? T.white : '#2A1A1E'} opacity={0.85} />
      <Path d="M47 44h6l3 26-6 8-6-8Z" fill={lit ? T.neon : '#3A0D16'} />
    </Svg>
  );
});

/** Néon : halo + tube, avec un grésillement irrégulier. */
export function Flicker({ children, speed = 3600, depth = 0.72 }: { children: ReactNode; speed?: number; depth?: number }) {
  const t = useLoop(speed, { yoyo: false, rest: 0.5 });
  const style = useAnimatedStyle(() => {
    const x = t.value;
    const off = (x > 0.06 && x < 0.075) || (x > 0.1 && x < 0.13) || (x > 0.61 && x < 0.625);
    return { opacity: off ? 1 - depth : 1 };
  });
  return <Animated.View style={style}>{children}</Animated.View>;
}

/** Lampe d'interrogatoire qui se balance. */
export function SwingLamp({ width, height }: { width: number; height: number }) {
  const t = useLoop(3200, { rest: 0.5 });
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${(t.value - 0.5) * 9}deg` }] }));
  return (
    <Animated.View style={[{ position: 'absolute', top: -6, left: 0, width, height, transformOrigin: 'top', pointerEvents: 'none' }, style]}>
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          <LinearGradient id="ff-cone" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFD9C9" stopOpacity={0.5} />
            <Stop offset="1" stopColor="#FF5A5A" stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Line x1={width / 2} y1={0} x2={width / 2} y2={50} stroke="#3B0A14" strokeWidth={5} />
        <Polygon points={`${width / 2 - 34},84 ${width / 2 + 34},84 ${width * 0.96},${height} ${width * 0.04},${height}`} fill="url(#ff-cone)" />
        <Path d={`M${width / 2 - 44} 84C${width / 2 - 40} 58 ${width / 2 - 18} 46 ${width / 2} 46C${width / 2 + 18} 46 ${width / 2 + 40} 58 ${width / 2 + 44} 84Z`} fill={T.bloodSoft} />
        <Ellipse cx={width / 2} cy={84} rx={44} ry={8} fill="#FFE8DC" />
      </Svg>
    </Animated.View>
  );
}

/** Transition : un store vénitien se ferme puis se rouvre. */
export function BlindsCover({ p }: CoverProps) {
  const count = 11;
  return (
    <View style={StyleSheet.absoluteFill}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={{ position: 'absolute', left: 0, right: 0, top: `${(i / count) * 100}%`, height: `${100 / count + 0.3}%` }}>
          <SlatFill p={p} index={i} count={count} />
        </View>
      ))}
    </View>
  );
}
function SlatFill({ p, index, count }: { p: SharedValue<number>; index: number; count: number }) {
  const style = useAnimatedStyle(() => {
    const v = p.value <= 1 ? p.value : 2 - p.value;
    const d = (index / count) * 0.3;
    return { transform: [{ scaleY: Math.min(1, Math.max(0, (v - d) / 0.7)) }] };
  });
  return (
    <Animated.View style={[styles.slatFill, style]}>
      <View style={styles.slatEdge} />
    </Animated.View>
  );
}
/** Affiche du hub : une ruelle, trois suspects, une enseigne. */
export const Card = memo(function Card({ width, height, animate }: CardProps) {
  const blink = useLoop(2900, { yoyo: false, active: animate, rest: 0.5 });
  const sign = useAnimatedStyle(() => ({ opacity: blink.value > 0.08 && blink.value < 0.13 ? 0.35 : 1 }));
  const grin = useLoop(2300, { active: animate, rest: 1 });
  const eyes = useAnimatedStyle(() => ({ opacity: 0.55 + grin.value * 0.45 }));
  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height} viewBox="0 0 170 241" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="ffc-fond" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#12040A" /><Stop offset="0.5" stopColor="#4A0914" /><Stop offset="1" stopColor="#0B0406" />
          </LinearGradient>
          <RadialGradient id="ffc-halo" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={T.neon} stopOpacity={0.75} /><Stop offset="1" stopColor={T.neon} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={170} height={241} fill="url(#ffc-fond)" />
        {[62, 84, 106, 128, 150].map((y, i) => <Line key={y} x1={0} x2={170} y1={y} y2={y} stroke="#fff" strokeOpacity={i % 2 ? 0.08 : 0.18} strokeWidth={i % 2 ? 1 : 1.8} />)}
        <Circle cx={85} cy={58} r={74} fill="url(#ffc-halo)" />
        {/* Suspects */}
        <Path d="M-6 190C-8 140 2 122 18 117L22 108C12 98 14 76 30 76C46 76 48 98 38 108L42 117C58 122 68 140 66 190Z" fill="#1B080D" />
        <Path d="M104 190C102 140 112 122 128 117L132 108C122 98 124 76 140 76C156 76 158 98 148 108L152 117C168 122 178 140 176 190Z" fill="#1B080D" />
        <Path d="M36 198C32 136 46 116 68 109L74 97C60 85 62 54 85 54C108 54 110 85 96 97L102 109C124 116 138 136 134 198Z" fill="#050102" />
        <Path d="M38 198C34 136 48 118 68 111L74 99C61 86 63 56 85 56C107 56 109 86 96 99L102 111C122 118 136 136 132 198Z" fill="#0B0305" />
        <Path d="M58 66C61 46 71 38 85 38C99 38 109 46 112 66C124 68 128 71 128 73C112 69 58 69 42 73C42 71 46 68 58 66Z" fill="#0B0305" />
        <Path d="M60 62h50l1 5H59Z" fill={T.neon} />
        <Polygon points="0,186 170,186 170,241 0,241" fill="#070203" />
        <Rect x={0} y={186} width={170} height={2} fill={T.bloodSoft} />
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, eyes]}>
        <Svg width={width} height={height} viewBox="0 0 170 241" preserveAspectRatio="xMidYMid slice">
          <Path d="M72 77Q77 73 82 78Q77 81 72 77ZM88 78Q93 73 98 77Q93 81 88 78Z" fill={T.neon} />
          <Path d="M71 87Q85 101 99 87Q95 99 85 99.5Q75 99 71 87Z" fill="#fff" />
        </Svg>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, sign]}>
        <Svg width={width} height={height} viewBox="0 0 170 241" preserveAspectRatio="xMidYMid slice">
          <Path d="M50 9H120A9 9 0 0 1 129 18V26A9 9 0 0 1 120 35H50A9 9 0 0 1 41 26V18A9 9 0 0 1 50 9Z" fill="none" stroke={T.neon} strokeWidth={7} strokeOpacity={0.28} />
          <Path d="M50 9H120A9 9 0 0 1 129 18V26A9 9 0 0 1 120 35H50A9 9 0 0 1 41 26V18A9 9 0 0 1 50 9Z" fill="none" stroke="#FFC2C8" strokeWidth={2.6} />
          <Path d="M56 22Q64 14 72 22Q64 30 56 22ZM98 22Q106 14 114 22Q106 30 98 22Z" fill="none" stroke={T.neon} strokeWidth={2.6} />
          <Path d="M78 25Q85 31 92 25" fill="none" stroke={T.neon} strokeWidth={2.6} strokeLinecap="round" />
        </Svg>
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  slatFill: { flex: 1, zIndex: 0, backgroundColor: '#080203' },
  slatEdge: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: T.bloodSoft },
});
