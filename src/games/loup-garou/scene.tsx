import { memo, useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { hasImage } from '@/assets/images';
import { seeded } from '@/core/random';
import { ArtSlot } from '@/core/ui/ArtSlot';
import { useLoop } from '@/core/ui/motion';
import { useScreen } from '@/core/ui/useScreen';
import { T } from './theme';

type Light = 'nuit' | 'jour';
/** Toutes les couches sont dessinées dans un cadre de 460 × 800, plus large que l'écran pour la parallaxe. */
const W = 460;
const H = 800;

/** Une rangée de sapins : chemin unique, donc une seule forme à dessiner. */
function firs(seed: number, base: number, min: number, max: number, step: number): string {
  const rng = seeded(seed);
  let d = `M-20 ${H}V${base}`;
  for (let x = -20; x < W + 30; x += step) {
    const h = min + rng() * (max - min);
    const w = step * (0.62 + rng() * 0.3);
    const y = base + (rng() - 0.5) * 12;
    const mid = x + step / 2;
    d += `L${mid - w * 0.62} ${y}L${mid - w * 0.22} ${y - h * 0.36}L${mid - w * 0.42} ${y - h * 0.36}L${mid - w * 0.12} ${y - h * 0.7}L${mid - w * 0.24} ${y - h * 0.7}L${mid} ${y - h}L${mid + w * 0.24} ${y - h * 0.7}L${mid + w * 0.12} ${y - h * 0.7}L${mid + w * 0.42} ${y - h * 0.36}L${mid + w * 0.22} ${y - h * 0.36}L${mid + w * 0.62} ${y}`;
  }
  return `${d}V${H}Z`;
}
const FAR = firs(7, 520, 34, 70, 21);
const MIDDLE = firs(19, 610, 70, 130, 36);
const NEAR = firs(4, 760, 130, 240, 74);

const COLORS: Record<Light, { sky: [string, string, string]; hill: string; hill2: string; far: string; middle: string; near: string; house: string; roof: string; window: string; mist: string }> = {
  nuit: { sky: ['#070B1E', '#1B2756', '#4A5E94'], hill: '#26355F', hill2: '#1D294E', far: '#1A2547', middle: '#111A36', near: '#060A1A', house: '#1B2444', roof: '#0F1630', window: '#FFC163', mist: '#9FB3D9' },
  jour: { sky: ['#5F8FA8', '#F0B48A', '#FBE3B4'], hill: '#B08A74', hill2: '#94715F', far: '#7A6455', middle: '#4F4A3C', near: '#2B2B22', house: '#E3C79B', roof: '#8A4632', window: '#6A4A35', mist: '#FFF1D8' },
};

const Sky = memo(function Sky({ light }: { light: Light }) {
  const c = COLORS[light];
  const stars = useMemo(() => {
    const rng = seeded(3);
    return Array.from({ length: 70 }, () => ({ x: rng() * W, y: rng() * 400, r: 0.6 + rng() * 1.5, o: 0.35 + rng() * 0.6 }));
  }, []);
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice">
      <Defs>
        <LinearGradient id={`vb-ciel-${light}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={c.sky[0]} /><Stop offset="0.42" stopColor={c.sky[1]} /><Stop offset="0.7" stopColor={c.sky[2]} />
        </LinearGradient>
      </Defs>
      <Rect width={W} height={H} fill={`url(#vb-ciel-${light})`} />
      {light === 'nuit' ? stars.map((s, i) => <Circle key={i} cx={s.x} cy={s.y} r={s.r} fill={T.moon} opacity={s.o} />) : (
        <G fill="#FFF4DC" opacity={0.65}>
          <Path d="M40 190q12-22 38-16q12-24 42-14q26-4 28 22q24 0 22 16H28q-6-4 12-8Z" />
          <Path d="M300 110q10-18 32-12q12-20 36-10q20-2 22 18q18 0 18 13H288q-2-6 12-9Z" opacity={0.7} />
        </G>
      )}
    </Svg>
  );
});

const Hills = memo(function Hills({ light }: { light: Light }) {
  const c = COLORS[light];
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice">
      <Path d="M-10 800V470L46 408L84 436L142 356L190 414L236 380L300 446L352 392L404 440L470 398V800Z" fill={c.hill} />
      <Path d="M-10 800V520Q70 450 150 492T310 480T470 500V800Z" fill={c.hill2} />
      <Path d={FAR} fill={c.far} />
    </Svg>
  );
});

/** Le village : une église au milieu, des maisons serrées, des fenêtres allumées la nuit. */
const Village = memo(function Village({ light }: { light: Light }) {
  const c = COLORS[light];
  const house = (x: number, y: number, w: number, h: number, k: number) => (
    <G key={k}>
      <Rect x={x} y={y} width={w} height={h + 60} fill={c.house} />
      <Path d={`M${x - 6} ${y + 2}L${x + w / 2} ${y - w * 0.66}L${x + w + 6} ${y + 2}Z`} fill={c.roof} />
      <Rect x={x + w * 0.18} y={y + 9} width={w * 0.22} height={12} rx={1} fill={c.window} />
      {k % 2 ? <Rect x={x + w * 0.6} y={y + 9} width={w * 0.22} height={12} rx={1} fill={c.window} opacity={0.85} /> : null}
      <Rect x={x + w * 0.72} y={y - w * 0.62} width={7} height={18} fill={c.roof} />
    </G>
  );
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice">
      {[house(92, 540, 40, 40, 1), house(312, 536, 44, 40, 2), house(138, 526, 38, 40, 3), house(272, 528, 36, 40, 4)]}
      <G>
        <Rect x={196} y={496} width={60} height={100} fill={c.house} />
        <Path d="M190 500L226 462L262 500Z" fill={c.roof} />
        <Rect x={212} y={430} width={28} height={90} fill={c.house} />
        <Path d="M206 434L226 366L246 434Z" fill={c.roof} />
        <Path d="M226 350V370M220 356H232" stroke={c.roof} strokeWidth={3} />
        <Circle cx={226} cy={449} r={8} fill={light === 'nuit' ? '#FFE0A0' : '#FFF6E0'} />
        <Path d="M226 449V443M226 449L230 451" stroke={c.roof} strokeWidth={1.6} />
        <Path d="M219 596V566a7 9 0 0 1 14 0V596Z" fill={light === 'nuit' ? '#FFC163' : '#5B3A29'} />
        <Path d="M203 530a5 8 0 0 1 10 0v14h-10ZM239 530a5 8 0 0 1 10 0v14h-10Z" fill={c.window} />
      </G>
      {[house(60, 560, 46, 46, 5), house(346, 562, 48, 46, 7), house(118, 566, 42, 40, 6), house(294, 566, 42, 40, 9)]}
      <Path d={MIDDLE} fill={c.middle} />
    </Svg>
  );
});

const Foreground = memo(function Foreground({ light }: { light: Light }) {
  const c = COLORS[light];
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice">
      <Path d={NEAR} fill={c.near} />
      <Path d="M-20 800V300C6 330 10 420 4 520C30 500 48 470 60 430C58 500 40 560 8 590C14 660 20 730 34 800Z" fill={c.near} />
      <Path d="M480 800V260C450 300 452 390 458 470C436 456 420 430 412 396C410 460 428 520 456 548C450 640 444 720 430 800Z" fill={c.near} />
    </Svg>
  );
});

/** Lune dessinée à sa phase : elle se remplit nuit après nuit. */
export const Moon = memo(function Moon({ size, night = 4 }: { size: number; night?: number }) {
  // De croissant (nuit 1) à pleine lune (nuit 4), puis elle reste pleine.
  const shift = Math.min(1, (night - 1) / 3) * 78;
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Defs>
        <RadialGradient id="vb-halo" cx="50%" cy="50%" r="50%">
          <Stop offset="0.55" stopColor={T.moon} stopOpacity={0.45} /><Stop offset="1" stopColor={T.moon} stopOpacity={0} />
        </RadialGradient>
        <ClipPath id="vb-disque"><Circle cx={60} cy={60} r={36} /></ClipPath>
      </Defs>
      <Circle cx={60} cy={60} r={60} fill="url(#vb-halo)" />
      <Circle cx={60} cy={60} r={36} fill={T.moon} />
      <G fill="#DCC48E" opacity={0.6}><Circle cx={48} cy={50} r={7} /><Circle cx={70} cy={66} r={10} /><Circle cx={56} cy={78} r={5} /><Circle cx={74} cy={42} r={4} /></G>
      {shift < 78 ? <G clipPath="url(#vb-disque)"><Circle cx={60 - 24 - shift} cy={56} r={38} fill="#141D42" opacity={0.93} /></G> : null}
    </Svg>
  );
});

const Sun = memo(function Sun({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Defs>
        <RadialGradient id="vb-soleil" cx="50%" cy="50%" r="50%">
          <Stop offset="0.4" stopColor="#FFE7A8" stopOpacity={0.85} /><Stop offset="1" stopColor="#FFC879" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={60} cy={60} r={60} fill="url(#vb-soleil)" />
      <Circle cx={60} cy={60} r={27} fill="#FFF3CF" />
    </Svg>
  );
});

const MistBank = memo(function MistBank({ color, id }: { color: string; id: string }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 600 160" preserveAspectRatio="none">
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={color} stopOpacity={0.6} /><Stop offset="0.6" stopColor={color} stopOpacity={0.24} /><Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={130} cy={92} rx={190} ry={54} fill={`url(#${id})`} />
      <Ellipse cx={330} cy={72} rx={230} ry={62} fill={`url(#${id})`} />
      <Ellipse cx={500} cy={100} rx={170} ry={46} fill={`url(#${id})`} />
    </Svg>
  );
});

function Layer({ drift, depth, children }: { drift: SharedValue<number>; depth: number; children: ReactNode }) {
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: (drift.value - 0.5) * depth }] }));
  return <Animated.View style={[styles.layer, style]}>{children}</Animated.View>;
}

/** Le banc de brume du premier plan, gardé même devant une image fournie. */
function Mist({ light, mist }: { light: Light; mist: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(mist.value, [0, 1], [60, -90]) }] }));
  return <Animated.View style={[styles.mist, { bottom: '13%' }, style]}><MistBank color={COLORS[light].mist} id={`vb-b2-${light}`} /></Animated.View>;
}

/** La brume seule, qui glisse devant le décor fourni de l'écran-titre. */
export function DriftingMist() {
  const mist = useLoop(23000, { rest: 0.5 });
  return <View style={[StyleSheet.absoluteFill, { overflow: 'hidden', pointerEvents: 'none' }]}><Mist light="nuit" mist={mist} /></View>;
}

function World({ light, drift, mist }: { light: Light; drift: SharedValue<number>; mist: SharedValue<number> }) {
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(mist.value, [0, 1], [-70, 60]) }] }));
  const c = COLORS[light];
  return (
    <>
      <Layer drift={drift} depth={8}><Hills light={light} /></Layer>
      <Animated.View style={[styles.mist, { bottom: '30%' }, a]}><MistBank color={c.mist} id={`vb-b1-${light}`} /></Animated.View>
      <Layer drift={drift} depth={18}><Village light={light} /></Layer>
      <Mist light={light} mist={mist} />
      <Layer drift={drift} depth={38}><Foreground light={light} /></Layer>
    </>
  );
}

/**
 * Ciel, astre et paysage. Une image fournie remplace le ciel et le paysage ; l'astre reste dessiné
 * par-dessus, car il informe : phase de la lune selon la nuit, course du soleil pendant le débat.
 */
function Land({ light, drift, mist, children }: { light: Light; drift: SharedValue<number>; mist: SharedValue<number>; children: ReactNode }) {
  const slot = light === 'nuit' ? 'loup.nuit' : 'loup.jour';
  const [drawn, setDrawn] = useState(!hasImage(slot));
  if (drawn) return <><Sky light={light} />{children}<World light={light} drift={drift} mist={mist} /></>;
  return (
    <>
      <Layer drift={drift} depth={18}><ArtSlot slot={slot} style={StyleSheet.absoluteFill} onFail={() => setDrawn(true)}>{null}</ArtSlot></Layer>
      {children}
      <Mist light={light} mist={mist} />
    </>
  );
}

/**
 * La vallée de Valbrume. `light` : 0 nuit, 1 jour. Une valeur partagée anime l'aube ou le crépuscule ;
 * un nombre fixe ne monte que les couches utiles.
 */
export function Valley({ light, night = 1, sun, still = false, dim = 0, lift = 0, calm = false }: {
  light: SharedValue<number> | 0 | 1; night?: number;
  /** Course du soleil : 0 au lever, 1 au coucher. */
  sun?: SharedValue<number>; still?: boolean; dim?: number; lift?: number;
  /** Lune estompée, quand un nom ou une carte se pose devant elle. */
  calm?: boolean;
}) {
  const { width, height } = useScreen();
  const drift = useLoop(17000, { rest: 0.5, active: !still });
  const mist = useLoop(23000, { rest: 0.5, active: !still });
  const fixed = useSharedValue(typeof light === 'number' ? light : 0);
  const level = typeof light === 'number' ? fixed : light;
  const noon = useSharedValue(0.35);
  const course = sun ?? noon;
  const both = typeof light !== 'number';
  const day = useAnimatedStyle(() => ({ opacity: both ? level.value : 1 }));
  const size = Math.min(width * 0.52, height * 0.3);
  const moon = useAnimatedStyle(() => ({
    opacity: (both ? 1 - level.value : 1) * (calm ? 0.3 : 1),
    transform: [{ translateY: both ? level.value * height * 0.35 : 0 }],
  }));
  const star = useAnimatedStyle(() => {
    const rise = both ? 1 - level.value : 0;
    const x = interpolate(course.value, [0, 1], [width * 0.06, width * 0.94]) - size / 2;
    const y = height * 0.3 - Math.sin(Math.PI * (0.08 + course.value * 0.84)) * height * 0.24 + rise * height * 0.3;
    return { transform: [{ translateX: x }, { translateY: y }] };
  });
  return (
    <View style={[StyleSheet.absoluteFill, styles.world]}>
      <View style={[StyleSheet.absoluteFill, lift ? { transform: [{ translateY: -lift }] } : null]}>
        {both || light === 0 ? (
          <View style={StyleSheet.absoluteFill}>
            <Land light="nuit" drift={drift} mist={mist}>
              <Animated.View style={[{ position: 'absolute', right: width * 0.02, top: height * 0.07 }, moon]}><Moon size={size} night={night} /></Animated.View>
            </Land>
          </View>
        ) : null}
        {both || light === 1 ? (
          <Animated.View style={[StyleSheet.absoluteFill, day]}>
            <Land light="jour" drift={drift} mist={mist}>
              <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, star]}><Sun size={size} /></Animated.View>
            </Land>
          </Animated.View>
        ) : null}
      </View>
      {dim > 0 ? <View style={[StyleSheet.absoluteFill, { backgroundColor: T.deep, opacity: dim }]} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  world: { overflow: 'hidden', backgroundColor: T.night, pointerEvents: 'none' },
  layer: { ...StyleSheet.absoluteFill, left: -24, right: -24 },
  mist: { position: 'absolute', left: '-20%', width: '140%', height: '22%' },
});
