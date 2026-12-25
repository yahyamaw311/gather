import { memo, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from 'react-native-svg';

import type { ImageSlot } from '@/assets/images';
import { ArtSlot } from '@/core/ui/ArtSlot';
import type { Family } from './content/places';

const N = '#12314F', C = '#E8603C', S = '#F4DFB4', G1 = '#2F7A6A', Y = '#D7A33E', W = '#FFF8E6';

/** Rayons de soleil d'affiche de voyage. */
const rays = (cx: number, cy: number, fill: string) => (
  <G fill={fill} opacity={0.35}>{Array.from({ length: 12 }, (_, i) => <Path key={i} d={`M${cx} ${cy}L${cx + 340 * Math.cos((i * Math.PI) / 6)} ${cy + 340 * Math.sin((i * Math.PI) / 6)}L${cx + 340 * Math.cos((i * Math.PI) / 6 + 0.26)} ${cy + 340 * Math.sin((i * Math.PI) / 6 + 0.26)}Z`} />)}</G>
);

/** Illustrations de secours : aplats simples, une composition par famille de lieux. */
const SCENES: Record<Family, ReactNode> = {
  mer: (
    <G><Rect width={300} height={200} fill="#F7C873" />{rays(220, 90, W)}<Circle cx={220} cy={90} r={30} fill={C} />
      <Rect y={112} width={300} height={88} fill="#3E93A6" /><Path d="M0 132q25-10 50 0t50 0t50 0t50 0t50 0t50 0V200H0Z" fill="#2A7488" /><Path d="M0 160q25-10 50 0t50 0t50 0t50 0t50 0t50 0V200H0Z" fill={N} />
      <Path d="M60 138H160L146 158H74Z" fill={C} /><Path d="M106 40V134H58Q92 100 106 40Z" fill={W} /><Path d="M113 56V134H152Q140 90 113 56Z" fill={S} /></G>
  ),
  ville: (
    <G><Rect width={300} height={200} fill="#F2A48B" />{rays(150, 170, S)}<Path d="M0 110H30V80H66V120H92V50H132V104H160V70H204V118H230V36H262V96H300V200H0Z" fill="#B85A4A" />
      <Path d="M0 150H46V104H88V200H0ZM116 200V88H176V200ZM206 200V126H300V200Z" fill={N} /><G fill={Y}>{[124, 144, 160].map((x) => [98, 118, 138].map((y) => <Rect key={`${x}${y}`} x={x} y={y} width={9} height={12} />))}{[54, 70].map((x) => [116, 138].map((y) => <Rect key={`${x}${y}`} x={x} y={y} width={9} height={12} />))}</G>
      <Path d="M206 142H300V158H206Z" fill={W} /><Path d="M206 142h16v16h-16zM238 142h16v16h-16zM270 142h16v16h-16z" fill={C} /></G>
  ),
  montagne: (
    <G><Rect width={300} height={200} fill="#9CCBD6" /><Circle cx={66} cy={50} r={24} fill={W} /><Path d="M-20 200L80 70L150 200Z" fill="#5D8AA0" /><Path d="M60 200L190 30L320 200Z" fill={N} /><Path d="M190 30L152 80L172 74L190 92L208 72L230 82Z" fill={W} /><Path d="M80 70L56 101L76 96L98 104Z" fill={W} />
      <Path d="M0 90L300 40" stroke={C} strokeWidth={3} /><Path d="M98 74V88M80 88H116V112H80Z" stroke={C} strokeWidth={3} fill={C} /><Rect x={86} y={93} width={24} height={9} fill={W} /><Path d="M0 178Q80 160 160 180T300 172V200H0Z" fill={W} /><Path d="M20 184l12-30 12 30zM250 182l13-34 13 34z" fill={G1} /></G>
  ),
  transport: (
    <G><Rect width={300} height={200} fill="#F4DFB4" />{rays(150, 120, '#EDBE74')}<Path d="M0 150Q80 110 160 144T300 128V200H0Z" fill={G1} /><Path d="M0 176H300" stroke={N} strokeWidth={5} /><Path d="M0 186H300" stroke={N} strokeWidth={3} strokeDasharray="6 10" />
      <Path d="M30 120H210Q256 122 262 168H30Z" fill={C} /><Path d="M30 154H260V168H30Z" fill={N} /><G fill={W}><Rect x={44} y={130} width={26} height={16} /><Rect x={80} y={130} width={26} height={16} /><Rect x={116} y={130} width={26} height={16} /><Rect x={152} y={130} width={26} height={16} /><Path d="M190 130H214Q232 132 240 146H190Z" /></G>
      <G transform="translate(196 28) rotate(-14)"><Path d="M0 14Q30 4 66 12Q74 16 66 20H0Z" fill={N} /><Path d="M26 14L12 40H24L44 18ZM0 14L-8 0H2L12 13Z" fill={N} /></G></G>
  ),
  culture: (
    <G><Rect width={300} height={200} fill="#6E3B5E" /><Path d="M60 0L10 200H130ZM240 0L170 200H290Z" fill="#F7D98B" opacity={0.3} /><Path d="M50 84L150 34L250 84Z" fill={S} /><Path d="M88 78L150 48L212 78Z" fill={C} /><Rect x={50} y={84} width={200} height={14} fill={W} />
      <G fill={S}>{[62, 102, 142, 182, 222].map((x) => <Rect key={x} x={x} y={98} width={18} height={70} />)}</G><Path d="M40 168H260V180H40ZM26 180H274V194H26Z" fill={W} /><Rect x={128} y={112} width={46} height={56} fill={N} /><Circle cx={151} cy={134} r={10} fill={Y} /></G>
  ),
  fete: (
    <G><Rect width={300} height={200} fill="#233A6B" /><G stroke={Y} strokeWidth={4} fill="none"><Circle cx={196} cy={92} r={62} /><Path d="M196 30V154M134 92H258M152 48L240 136M240 48L152 136" strokeWidth={2.4} /></G><G fill={C}>{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <Circle key={a} cx={196 + 62 * Math.cos((a * Math.PI) / 180)} cy={92 + 62 * Math.sin((a * Math.PI) / 180)} r={9} />)}</G><Path d="M196 92L168 190M196 92L224 190" stroke={W} strokeWidth={6} />
      <Path d="M20 200V130L74 92L128 130V200Z" fill={W} /><Path d="M20 130L74 92V200H48V130ZM100 118L128 130V200H100Z" fill={C} /><Path d="M74 92V72L96 80L74 86" fill={Y} stroke={Y} strokeWidth={3} /><Path d="M0 20Q80 54 160 16" stroke={W} strokeWidth={2} fill="none" /><G fill={Y}><Path d="M20 26l14 4-10 12zM60 36l14-2-6 14zM100 34l14-5-4 15z" /></G></G>
  ),
  nature: (
    <G><Rect width={300} height={200} fill="#CFE3B0" /><Circle cx={230} cy={50} r={26} fill={Y} /><Path d="M0 130Q70 80 150 122T300 100V200H0Z" fill="#6FA66A" /><Path d="M0 160Q90 130 170 156T300 146V200H0Z" fill={G1} />
      <Path d="M40 156V70M40 70L10 130H70ZM40 44L16 98H64Z" fill="#1F5A4E" stroke="#1F5A4E" strokeWidth={4} /><Path d="M262 156V80M262 60L232 128H292Z" fill="#1F5A4E" stroke="#1F5A4E" strokeWidth={4} /><Path d="M102 176L150 104L198 176Z" fill={C} /><Path d="M150 104L134 176H166Z" fill={N} /><Path d="M150 104L198 176L214 168L158 104Z" fill="#B8401F" /></G>
  ),
  travail: (
    <G><Rect width={300} height={200} fill="#F0B75A" /><Path d="M0 200V120H50V96H92V200ZM210 200V84H300V200Z" fill="#C9772E" /><Path d="M96 200V66H204V200Z" fill={W} /><Path d="M96 66H204V84H96Z" fill={C} /><G fill={N}>{[108, 140, 172].map((x) => [96, 122].map((y) => <Rect key={`${x}${y}`} x={x} y={y} width={20} height={16} />))}<Rect x={134} y={156} width={32} height={44} /></G>
      <Path d="M244 200V24M190 40H296M244 24L200 40M244 24L286 40M212 40V74" stroke={N} strokeWidth={6} fill="none" /><Rect x={202} y={74} width={20} height={16} fill={C} /><Circle cx={150} cy={75} r={6} fill={W} /></G>
  ),
  histoire: (
    <G><Rect width={300} height={200} fill="#E9A37A" /><Circle cx={72} cy={56} r={26} fill={S} /><Path d="M0 160Q90 120 180 150T300 140V200H0Z" fill="#7B5A3A" /><Path d="M96 170V70H112V80H124V70H140V170ZM200 170V70H216V80H228V70H244V170Z" fill={N} /><Path d="M134 170V96H148V106H162V96H178V106H192V96H206V170Z" fill="#24507A" /><Path d="M154 170V142Q170 118 186 142V170Z" fill={S} />
      <Path d="M118 70V34L146 44L118 54M222 70V34L250 44L222 54" fill={C} stroke={C} strokeWidth={3} /><Path d="M0 176Q100 158 200 178T300 172V200H0Z" fill={G1} /></G>
  ),
  ailleurs: (
    <G><Rect width={300} height={200} fill="#0D2338" /><G fill={W}>{[[30, 30], [80, 70], [140, 24], [250, 120], [276, 40], [44, 118], [186, 60], [110, 110]].map(([x, y]) => <Circle key={`${x}`} cx={x} cy={y} r={2.4} />)}</G><Circle cx={226} cy={66} r={34} fill={C} /><Path d="M176 78Q226 96 278 52Q292 40 270 44Q286 50 262 64Q226 84 190 76Q166 70 176 78Z" fill={Y} />
      <Path d="M0 172Q70 138 150 162T300 150V200H0Z" fill="#8FA6B8" /><Circle cx={60} cy={176} r={9} fill="#6D8597" /><Circle cx={220} cy={174} r={12} fill="#6D8597" /><Path d="M118 160V96Q132 56 146 96V160Z" fill={W} /><Circle cx={132} cy={106} r={8} fill="#3E93A6" /><Path d="M118 130L100 166H118ZM146 130L164 166H146Z" fill={C} /></G>
  ),
};

/** Décor d'affiche, un par famille de lieux ; remplaçable par une image fournie. */
export const Scene = memo(function Scene({ family, width, height, radius = 0 }: { family: Family; width: number; height: number; radius?: number }) {
  return (
    <ArtSlot slot={`espion.lieu.${family}` as ImageSlot} style={{ width, height, borderRadius: radius, overflow: 'hidden' }}>
      <Svg width={width} height={height} viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
        <Defs><ClipPath id={`ti-${family}`}><Rect width={300} height={200} /></ClipPath></Defs>
        <G clipPath={`url(#ti-${family})`}>{SCENES[family]}</G>
      </Svg>
    </ArtSlot>
  );
});
