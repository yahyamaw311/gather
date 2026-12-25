import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { ArtSlot } from '@/core/ui/ArtSlot';
import { useLoop } from '@/core/ui/motion';
import type { CoverProps } from '@/core/ui/Stage';
import { Txt } from '@/core/ui/Txt';
import type { CardProps } from '../types';
import { S } from './strings';
import { T } from './theme';

/** Le bureau vu de dessus : bois, sous-main vert, lampe. */
export const Desk = memo(function Desk({ width, height }: { width: number; height: number }) {
  const planks = Math.ceil(height / 96);
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
      <Defs>
        <RadialGradient id="df-lampe" cx="50%" cy="22%" r="80%"><Stop offset="0" stopColor="#FFE3A0" stopOpacity={0.36} /><Stop offset="0.55" stopColor="#FFE3A0" stopOpacity={0.05} /><Stop offset="1" stopColor="#000" stopOpacity={0.5} /></RadialGradient>
      </Defs>
      <Rect width={width} height={height} fill={T.desk} />
      {Array.from({ length: planks }, (_, i) => (
        <G key={i}>
          <Rect y={i * 96} width={width} height={94} fill={i % 2 ? '#53341F' : '#4A2E1C'} />
          <Path d={`M0 ${i * 96 + 28}Q${width * 0.3} ${i * 96 + 14} ${width * 0.6} ${i * 96 + 30}T${width} ${i * 96 + 24}M0 ${i * 96 + 66}Q${width * 0.4} ${i * 96 + 78} ${width} ${i * 96 + 60}`} stroke={T.deskDark} strokeOpacity={0.5} strokeWidth={2} fill="none" />
        </G>
      ))}
      <Rect x={10} y={height * 0.12} width={width - 20} height={height * 0.8} rx={8} fill={T.blotter} stroke={T.blotterDark} strokeWidth={4} />
      <G fill={T.brass}>
        <Path d={`M10 ${height * 0.12}h44l-44 44ZM${width - 10} ${height * 0.12}h-44l44 44ZM10 ${height * 0.92}h44l-44 -44ZM${width - 10} ${height * 0.92}h-44l44 -44Z`} />
      </G>
      <Circle cx={width * 0.86} cy={height * 0.86} r={34} fill="none" stroke="#1A2C23" strokeWidth={5} opacity={0.6} />
      <Rect width={width} height={height} fill="url(#df-lampe)" />
    </Svg>
  );
});

/** La signature : la mallette à double fond. */
export const Case = memo(function Case({ width, open }: { width: number; open: boolean }) {
  return (
    <ArtSlot slot="undercover.mallette" fit="contain" zoom={1.18} style={{ width, height: width * 0.8 }}>
      <Svg width={width} height={width * 0.8} viewBox="0 0 300 240">
        <Path d="M112 46V28Q112 16 126 16H174Q188 16 188 28V46" stroke={T.deskDark} strokeWidth={12} fill="none" />
        {open ? <Path d="M22 96L46 34H254L278 96Z" fill="#7A4E2C" stroke={T.deskDark} strokeWidth={5} /> : null}
        <Rect x={14} y={open ? 92 : 44} width={272} height={open ? 136 : 184} rx={14} fill="#8E5B33" stroke={T.deskDark} strokeWidth={5} />
        {open ? <Rect x={28} y={104} width={244} height={112} rx={6} fill="#3E1F16" /> : (
          <G>
            <Path d="M14 118H286" stroke={T.deskDark} strokeWidth={5} />
            <Path d="M28 58H272M28 214H272" stroke="#C99A62" strokeWidth={2.4} strokeDasharray="7 6" />
            {[70, 198].map((x) => <G key={x}><Rect x={x} y={102} width={32} height={34} rx={4} fill={T.brass} stroke={T.deskDark} strokeWidth={3} /><Circle cx={x + 16} cy={117} r={5} fill={T.deskDark} /><Path d={`M${x + 16} 118V128`} stroke={T.deskDark} strokeWidth={3} /></G>)}
            <Path d="M14 66V58Q14 44 28 44H42ZM286 66V58Q286 44 272 44H258ZM14 206V214Q14 228 28 228H42ZM286 206V214Q286 228 272 228H258Z" fill={T.brass} />
          </G>
        )}
      </Svg>
    </ArtSlot>
  );
});

export function Card({ width, height, animate }: CardProps) {
  const t = useLoop(3600, { active: animate, rest: 0.3 });
  const tilt = useAnimatedStyle(() => ({ transform: [{ rotate: `${interpolate(t.value, [0, 1], [-5, -2])}deg` }] }));
  return (
    <View style={{ width, height, overflow: 'hidden', backgroundColor: T.blotter }}>
      <Svg width={width} height={height} viewBox="0 0 200 284" preserveAspectRatio="xMidYMid slice">
        <Rect width={200} height={284} fill={T.desk} /><Rect x={10} y={10} width={180} height={264} rx={6} fill={T.blotter} />
        <Path d="M10 10h34l-34 34ZM190 10h-34l34 34ZM10 274h34l-34-34ZM190 274h-34l34-34Z" fill={T.brass} />
      </Svg>
      <Animated.View style={[{ position: 'absolute', left: width * 0.1, top: height * 0.14 }, tilt]}>
        <Svg width={width * 0.8} height={width * 0.86} viewBox="0 0 160 172">
          <Path d="M4 24V10H66L78 24H156V166H4Z" fill={T.kraftDark} /><Rect x={16} y={18} width={126} height={134} fill={T.paper} transform="rotate(3 80 80)" />
          <Rect x={30} y={34} width={52} height={58} fill="#fff" stroke={T.soft} strokeWidth={2} /><Path d="M34 82Q36 66 56 66T78 82V84H34Z" fill={T.ink} /><Circle cx={56} cy={54} r={11} fill="#C9A98A" /><Rect x={42} y={49} width={28} height={8} fill={T.ink} />
          <Path d="M92 42H132M92 54H124M92 66H132M32 108H130M32 120H112" stroke={T.ink} strokeWidth={6} /><Path d="M4 44H156V166H4Z" fill={T.kraft} opacity={0} />
          <G transform="rotate(-14 104 126)"><Rect x={58} y={106} width={92} height={36} rx={4} fill="none" stroke={T.stamp} strokeWidth={5} /><Path d="M70 124H138" stroke={T.stamp} strokeWidth={9} strokeDasharray="12 5" /></G>
        </Svg>
      </Animated.View>
    </View>
  );
}

/** Transition : une chemise cartonnée se referme sur le bureau, puis se retire. */
export function FolderCover({ p }: CoverProps) {
  const move = useAnimatedStyle(() => ({ transform: [{ translateY: `${interpolate(p.value, [0, 1, 2], [112, 0, -112])}%` }, { rotate: `${interpolate(p.value, [0, 1, 2], [5, 0, -4])}deg` }] }));
  const mark = useAnimatedStyle(() => ({ opacity: p.value > 0.6 ? 1 : 0, transform: [{ rotate: '-12deg' }, { scale: interpolate(p.value, [0.6, 0.95, 2], [1.7, 1, 1], 'clamp') }] }));
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      <Animated.View style={[styles.folder, move]}>
        <View style={styles.tab} />
        <Animated.View style={[styles.mark, mark]}><Txt maxFontSizeMultiplier={1} style={styles.markText}>{S.secretLabel.toUpperCase()}</Txt></Animated.View>
      </Animated.View>
    </View>
  );
}

/** Magnétophone : la bande passe d'une bobine à l'autre pendant le débat. */
export function Recorder({ width, part, running }: { width: number; part: number; running: boolean }) {
  const t = useLoop(2600, { yoyo: false, active: running });
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${t.value * 360}deg` }] }));
  const h = width * 0.56;
  const reel = width * 0.36;
  const tape = (full: number) => 22 + full * 24;
  return (
    <View style={{ width, height: h }}>
      <Svg width={width} height={h} viewBox="0 0 320 179" style={StyleSheet.absoluteFill}>
        <Defs><LinearGradient id="df-magneto" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#8A9490" /><Stop offset="1" stopColor="#5C6663" /></LinearGradient></Defs>
        <Rect x={2} y={2} width={316} height={175} rx={16} fill="url(#df-magneto)" stroke={T.ink} strokeWidth={4} />
        <Path d="M88 128H232" stroke="#3A241A" strokeWidth={3} /><Rect x={132} y={118} width={56} height={24} rx={4} fill={T.ink} /><Circle cx={160} cy={156} r={8} fill={running ? T.stamp : '#5E1A15'} />
        <Path d="M30 158H100M220 158H290" stroke={T.ink} strokeWidth={8} strokeLinecap="round" strokeDasharray="1 14" />
      </Svg>
      {[part, 1 - part].map((full, i) => (
        <Animated.View key={i} style={[{ position: 'absolute', top: h * 0.07, left: i ? width * 0.56 : width * 0.08, width: reel, height: reel }, spin]}>
          <Svg width={reel} height={reel} viewBox="0 0 100 100">
            <Circle cx={50} cy={50} r={48} fill="#D5DAD6" stroke={T.ink} strokeWidth={3} /><Circle cx={50} cy={50} r={tape(full)} fill="#3A241A" />
            <G fill="#8A9490">{[0, 120, 240].map((a) => <Path key={a} d="M50 14A8 8 0 0 1 50 30A8 8 0 0 1 50 14Z" transform={`rotate(${a} 50 50)`} />)}</G>
            <Circle cx={50} cy={50} r={13} fill="#EDEFEA" stroke={T.ink} strokeWidth={3} /><Path d="M50 40V60M41 45L59 55M59 45L41 55" stroke={T.ink} strokeWidth={3} />
          </Svg>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  folder: { position: 'absolute', left: -30, right: -30, top: -70, bottom: -70, backgroundColor: T.kraft, borderWidth: 4, borderColor: T.kraftDark, alignItems: 'center', justifyContent: 'center' },
  tab: { position: 'absolute', top: 60, left: 60, width: 150, height: 34, backgroundColor: T.kraftDark, borderTopLeftRadius: 10, borderTopRightRadius: 10 },
  mark: { borderWidth: 6, borderColor: T.stamp, paddingHorizontal: 18, paddingVertical: 8, borderRadius: 6 },
  markText: { fontFamily: T.title, fontSize: 38, color: T.stamp, letterSpacing: 2 },
});
