import { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { Avatar } from '@/core/players/Avatar';
import type { Player } from '@/core/players/types';
import { ArtSlot } from '@/core/ui/ArtSlot';
import { useLoop } from '@/core/ui/motion';
import { H } from './theme';

const CHECK = 14;

/** Nappe vichy : deux séries de bandes translucides qui se croisent. */
const Cloth = memo(function Cloth() {
  const bands = [];
  for (let i = -8; i < 8; i += 2) {
    bands.push(<Rect key={`v${i}`} x={i * CHECK} y={-120} width={CHECK} height={240} fill={H.tomato} opacity={0.5} />);
    bands.push(<Rect key={`h${i}`} x={-120} y={i * CHECK} width={240} height={CHECK} fill={H.tomato} opacity={0.5} />);
  }
  return <G>{bands}</G>;
});

const Table = memo(function Table({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="-120 -120 240 240">
      <Defs>
        <ClipPath id="nappe"><Circle cx={0} cy={0} r={84} /></ClipPath>
        <RadialGradient id="lampe" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FFE9A8" stopOpacity={0.55} />
          <Stop offset="1" stopColor="#FFE9A8" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={0} cy={0} r={118} fill="url(#lampe)" />
      <Ellipse cx={4} cy={9} rx={88} ry={86} fill="#041F1C" opacity={0.45} />
      <G clipPath="url(#nappe)">
        <Circle cx={0} cy={0} r={84} fill={H.paper} />
        <Cloth />
      </G>
      <Circle cx={0} cy={0} r={83} fill="none" stroke={H.paper} strokeWidth={3} strokeDasharray="7 5" />
      {/* Bols et verres */}
      <G>
        <Circle cx={-44} cy={-24} r={15} fill="#F4F0E4" /><Circle cx={-44} cy={-24} r={11} fill={H.mustard} />
        <Path d="M-51 -26l6 3M-46 -31l2 6M-40 -20l-6 -2M-38 -28l-5 3" stroke="#B9770A" strokeWidth={2.4} strokeLinecap="round" />
        <Circle cx={46} cy={-20} r={10} fill="#DDF1F5" /><Circle cx={46} cy={-20} r={7} fill="#E8742A" />
        <Circle cx={-38} cy={36} r={10} fill="#DDF1F5" /><Circle cx={-38} cy={36} r={7} fill="#7BB24A" />
        <Circle cx={42} cy={36} r={14} fill="#F4F0E4" /><Circle cx={38} cy={33} r={4.6} fill="#C62839" /><Circle cx={46} cy={34} r={4.6} fill="#C62839" /><Circle cx={42} cy={41} r={4.6} fill="#A91E30" />
      </G>
      {/* Le téléphone, au centre */}
      <G transform="rotate(-12)">
        <Rect x={-17} y={-30} width={34} height={62} rx={7} fill="#041F1C" opacity={0.35} transform="translate(3 4)" />
        <Rect x={-17} y={-31} width={34} height={62} rx={7} fill={H.ink} />
        <Rect x={-14} y={-27} width={28} height={54} rx={4} fill={H.green} />
        <Circle cx={-6} cy={-13} r={5} fill={H.tomato} /><Circle cx={7} cy={-13} r={5} fill={H.mustard} />
        <Circle cx={-6} cy={1} r={5} fill={H.sky} /><Circle cx={7} cy={1} r={5} fill={H.paper} />
        <Rect x={-9} y={13} width={18} height={6} rx={3} fill={H.tomato} />
      </G>
    </Svg>
  );
});

function Seat({ player, x, y, size, sway, index }: { player: Player; x: number; y: number; size: number; sway: SharedValue<number>; index: number }) {
  const style = useAnimatedStyle(() => {
    const phase = Math.sin((sway.value * 2 + index * 0.37) * Math.PI);
    return { transform: [{ translateY: phase * 2 }, { rotate: `${phase * 4}deg` }] };
  });
  return (
    <Animated.View style={[styles.seat, { left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size }, style]}>
      <Avatar avatar={player.avatar} color={player.color} size={size - 6} />
    </Animated.View>
  );
}

function EmptySeat({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <View style={[styles.empty, { left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size }]} />
  );
}

interface TableSceneProps {
  players: readonly Player[];
  width: number;
  height: number;
}

export const TableScene = memo(function TableScene({ players, width, height }: TableSceneProps) {
  const sway = useLoop(4200, { yoyo: false });
  const tableSize = height * 1.12;
  const seats = useMemo(() => {
    const n = Math.max(players.length, 6);
    const size = n > 16 ? 34 : n > 11 ? 40 : n > 8 ? 46 : 52;
    const rx = Math.min(width / 2 - size * 0.62, height * 0.42 + size * (n > 8 ? 1.5 : 0.95));
    const ry = height / 2 - size * 0.46;
    return Array.from({ length: n }, (_, i) => {
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
      return { x: width / 2 + Math.cos(a) * rx, y: height / 2 + Math.sin(a) * ry, size };
    });
  }, [players.length, width, height]);
  return (
    <View style={{ width, height }}>
      {/* L'image fournie remplace la table seule : les avatars restent assis autour. */}
      <ArtSlot slot="hub.table" fit="contain" style={{ position: 'absolute', left: (width - tableSize) / 2, top: (height - tableSize) / 2, width: tableSize, height: tableSize }}>
        <Table size={tableSize} />
      </ArtSlot>
      {seats.map((s, i) => {
        const player = players[i];
        return player ? (
          <Seat key={player.id} player={player} index={i} sway={sway} {...s} />
        ) : (
          <EmptySeat key={`vide${i}`} {...s} />
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  seat: {
    position: 'absolute', alignItems: 'center', justifyContent: 'center', backgroundColor: H.paper,
    boxShadow: '0px 4px 8px rgba(0,0,0,0.35)',
  },
  empty: { position: 'absolute', borderWidth: 2.5, borderStyle: 'dashed', borderColor: 'rgba(255,250,239,0.45)' },
});
