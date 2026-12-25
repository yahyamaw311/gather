import { memo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { hasImage } from '@/assets/images';
import { ArtSlot } from '@/core/ui/ArtSlot';
import { fitFont, Txt } from '@/core/ui/Txt';
import { ROLES } from './content/roles';
import type { RoleId } from './logic/roles';
import { T } from './theme';

const TINT: Record<RoleId, [string, string]> = {
  loup: ['#7A1A2C', '#2A0A16'],
  villageois: ['#A5742F', '#3E2A14'],
  voyante: ['#1F6A76', '#0D2A36'],
  sorciere: ['#4B7A3A', '#152A1C'],
  chasseur: ['#A9582A', '#3B1C10'],
  cupidon: ['#C2607A', '#4A1B30'],
  'petite-fille': ['#3E5FA3', '#141F45'],
  garde: ['#6C8093', '#1E2A38'],
};
const SKIN = '#F0C8A0';
const DARK = '#1B1420';

const WINDOW = 'M22 268V112C22 62 66 46 100 18C134 46 178 62 178 112V268Z';

/** Les personnages, dans la fenêtre en ogive de la carte (200 × 300). */
const FIGURES: Record<RoleId, React.ReactNode> = {
  loup: (
    <G>
      <Circle cx={100} cy={104} r={58} fill={T.moon} /><Circle cx={78} cy={88} r={8} fill="#DCC48E" opacity={0.6} /><Circle cx={132} cy={78} r={5} fill="#DCC48E" opacity={0.6} />
      <Path d="M22 270V214L44 226L48 198L70 214L100 190L130 214L152 198L156 226L178 214V270Z" fill="#20161F" />
      <Path d="M54 142L50 74L82 108Q100 102 118 108L150 74L146 142L162 160L142 166L148 186L124 188L112 216Q100 226 88 216L76 188L52 186L58 166L38 160Z" fill="#3A2C38" />
      <Path d="M60 128L58 92L78 112ZM140 128L142 92L122 112Z" fill="#8C3A44" />
      <Path d="M100 112L84 150L70 154L82 182L90 210Q100 218 110 210L118 182L130 154L116 150Z" fill="#6B5563" />
      <Path d="M62 144Q76 134 90 150Q76 158 62 144ZM138 144Q124 134 110 150Q124 158 138 144Z" fill="#FFD34D" />
      <Ellipse cx={78} cy={147} rx={3} ry={5} fill={DARK} /><Ellipse cx={122} cy={147} rx={3} ry={5} fill={DARK} />
      <Path d="M90 176Q100 168 110 176L103 188H97Z" fill={DARK} />
      <Path d="M82 194Q100 206 118 194L112 212Q100 220 88 212Z" fill="#5C0F1D" />
      <Path d="M86 196l4 12 5-9ZM114 196l-4 12-5-9Z" fill="#FFF6E6" />
    </G>
  ),
  villageois: (
    <G>
      <Path d="M22 270V170H60V140L84 116L108 140V170H178V270Z" fill="#5A3E1E" opacity={0.75} /><Rect x={74} y={146} width={20} height={20} fill="#FFC163" />
      <Path d="M150 74V270M136 74V104Q136 116 150 116T164 104V74" stroke="#D9C39A" strokeWidth={6} fill="none" strokeLinecap="round" />
      <Path d="M40 270C40 214 66 202 100 202C134 202 160 214 160 270Z" fill="#7C9A5A" /><Path d="M84 204L100 232L116 204Z" fill={T.parchment} />
      <Path d="M88 184H112V206Q100 216 88 206Z" fill="#DDAE84" />
      <Path d="M68 142C68 116 132 116 132 142C132 176 118 196 100 196C82 196 68 176 68 142Z" fill={SKIN} />
      <Path d="M70 158C74 176 84 170 100 170C116 170 126 176 130 158C132 188 116 202 100 202C84 202 68 188 70 158Z" fill="#8A4A22" />
      <Path d="M92 180Q100 186 108 180" stroke="#F0C8A0" strokeWidth={4} fill="none" strokeLinecap="round" />
      <Circle cx={86} cy={150} r={4} fill={DARK} /><Circle cx={114} cy={150} r={4} fill={DARK} /><Path d="M96 152Q100 164 106 160" stroke="#C98F62" strokeWidth={4} fill="none" strokeLinecap="round" />
      <Path d="M42 134Q100 108 158 134Q100 148 42 134Z" fill="#E5BC5E" /><Path d="M70 126C72 92 128 92 130 126Q100 134 70 126Z" fill="#F0CE78" /><Path d="M70 122Q100 132 130 122V128Q100 138 70 128Z" fill="#9B3A2A" />
      <Circle cx={150} cy={226} r={13} fill={SKIN} />
    </G>
  ),
  voyante: (
    <G>
      <G fill={T.moon}><Circle cx={46} cy={120} r={2.4} /><Circle cx={154} cy={104} r={2} /><Circle cx={62} cy={86} r={1.8} /><Path d="M142 134l3 7 7 3-7 3-3 7-3-7-7-3 7-3ZM52 154l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" /></G>
      <Path d="M34 270C34 206 62 190 100 190C138 190 166 206 166 270Z" fill="#7B3B5E" />
      <Path d="M60 150C54 84 146 84 140 150C146 190 150 206 158 220H42C50 206 54 190 60 150Z" fill="#B9853A" />
      <Path d="M72 144C72 116 128 116 128 144C128 174 114 190 100 190C86 190 72 174 72 144Z" fill="#D59E74" />
      <Path d="M68 136C74 108 126 108 132 136Q100 120 68 136Z" fill="#8F2F45" /><Circle cx={100} cy={122} r={6} fill="#F5D46B" />
      <Path d="M80 148Q88 142 95 148M105 148Q112 142 120 148" stroke={DARK} strokeWidth={3.6} fill="none" strokeLinecap="round" />
      <Path d="M91 172Q100 178 109 172" stroke="#8F2F45" strokeWidth={4} fill="none" strokeLinecap="round" />
      <Circle cx={70} cy={168} r={5} fill="#F5D46B" /><Circle cx={130} cy={168} r={5} fill="#F5D46B" />
      <Circle cx={100} cy={230} r={34} fill="#BFF1EC" opacity={0.28} /><Circle cx={100} cy={230} r={26} fill="#9BE3E0" /><Path d="M80 230Q100 210 120 230Q100 250 80 230Z" fill="#F7FFFC" /><Circle cx={100} cy={230} r={8} fill="#1F6A76" /><Circle cx={92} cy={218} r={4} fill="#fff" opacity={0.9} />
      <Path d="M62 250Q58 226 74 216L78 224Q72 234 76 254ZM138 250Q142 226 126 216L122 224Q128 234 124 254Z" fill="#D59E74" />
      <Path d="M70 262H130L122 252H78Z" fill="#C9A25A" />
    </G>
  ),
  sorciere: (
    <G>
      <Path d="M30 270C32 212 62 198 100 198C138 198 168 212 170 270Z" fill="#37264A" />
      <Path d="M62 150C46 176 48 214 40 232C62 226 70 206 74 184ZM138 150C154 176 152 214 160 232C138 226 130 206 126 184Z" fill="#C2542E" />
      <Path d="M70 144C70 118 130 118 130 144C130 176 114 200 100 200C86 200 70 176 70 144Z" fill="#CFE0A6" />
      <Path d="M80 150Q88 142 95 151M106 151Q112 142 121 150" stroke={DARK} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Path d="M99 152Q112 166 100 172" stroke="#8EA868" strokeWidth={4.5} fill="none" strokeLinecap="round" />
      <Path d="M86 182Q102 192 116 178" stroke="#5B2136" strokeWidth={4.5} fill="none" strokeLinecap="round" /><Circle cx={118} cy={166} r={2.6} fill="#7E9A5C" />
      <Path d="M36 136Q100 108 164 136Q100 156 36 136Z" fill="#241833" /><Path d="M64 130C78 92 88 60 124 38Q112 62 118 82C122 98 132 112 136 130Q100 142 64 130Z" fill="#37264A" /><Path d="M66 122Q100 134 134 122L136 131Q100 143 64 131Z" fill="#C9A25A" />
      <G><Path d="M42 212H58V226L68 250Q68 260 58 260H42Q32 260 32 250L42 226Z" fill="#D9F6D6" opacity={0.5} /><Path d="M38 236H62L67 250Q67 259 58 259H42Q33 259 33 250Z" fill="#57D37A" /><Rect x={40} y={205} width={20} height={9} rx={3} fill="#8A5A2B" /></G>
      <G><Path d="M142 212H158V226L168 250Q168 260 158 260H142Q132 260 132 250L142 226Z" fill="#F9D5D5" opacity={0.5} /><Path d="M138 236H162L167 250Q167 259 158 259H142Q133 259 133 250Z" fill="#E33B47" /><Rect x={140} y={205} width={20} height={9} rx={3} fill="#8A5A2B" /></G>
    </G>
  ),
  chasseur: (
    <G>
      <Path d="M22 270V210L40 160L58 210V170L74 130L90 180V270ZM178 270V200L160 140L142 200V270Z" fill="#5A2C16" opacity={0.7} />
      <Path d="M36 270C38 214 66 200 100 200C134 200 162 214 164 270Z" fill="#4F6B3A" /><Path d="M80 202L100 236L120 202Z" fill="#EAD7AC" /><Path d="M54 214L128 270H108L44 226Z" fill="#6B3E20" />
      <Path d="M70 146C70 118 130 118 130 146C130 178 116 198 100 198C84 198 70 178 70 146Z" fill="#E7B88C" />
      <Path d="M100 170Q84 160 66 176Q82 188 100 178Q118 188 134 176Q116 160 100 170Z" fill="#3E2415" />
      <Path d="M78 146L94 150M122 146L106 150" stroke="#3E2415" strokeWidth={5} strokeLinecap="round" /><Circle cx={87} cy={156} r={3.6} fill={DARK} /><Circle cx={113} cy={156} r={3.6} fill={DARK} />
      <Path d="M46 136Q64 118 100 118T154 136Q126 142 100 142T46 136Z" fill="#2F4A2A" /><Path d="M66 126L78 88Q100 78 122 90L134 126Q100 134 66 126Z" fill="#4F6B3A" /><Path d="M66 120Q100 130 133 120L135 128Q100 138 65 128Z" fill="#C9A25A" />
      <Path d="M126 118C134 84 154 64 168 60C166 86 152 108 134 124Z" fill="#C93B32" /><Path d="M130 120Q146 90 164 66" stroke="#F6D7C2" strokeWidth={2} fill="none" />
      <G transform="rotate(-24 60 226)"><Path d="M20 214Q58 186 96 214" stroke="#8A5A2B" strokeWidth={8} fill="none" strokeLinecap="round" /><Path d="M22 214L58 236L94 214" stroke="#EAD7AC" strokeWidth={2.4} fill="none" /><Path d="M58 194V268" stroke="#6B3E20" strokeWidth={10} strokeLinecap="round" /><Path d="M58 184V230M50 194L58 180L66 194" stroke="#E8E8EE" strokeWidth={4} fill="none" strokeLinecap="round" /></G>
    </G>
  ),
  cupidon: (
    <G>
      <Path d="M100 214C64 186 34 194 22 160V232C46 252 72 240 100 226C128 240 154 252 178 232V160C166 194 136 186 100 214Z" fill="#FFF3E2" /><Path d="M24 186Q50 214 84 214M24 208Q50 230 84 224M176 186Q150 214 116 214M176 208Q150 230 116 224" stroke="#E6C3B0" strokeWidth={3} fill="none" />
      <Path d="M58 270C58 222 76 206 100 206C124 206 142 222 142 270Z" fill="#F7DCE0" /><Path d="M74 212L128 262" stroke="#C9A25A" strokeWidth={8} />
      <Path d="M70 150C70 122 130 122 130 150C130 182 116 200 100 200C84 200 70 182 70 150Z" fill="#F7CFA8" />
      <G fill="#F2B84B"><Circle cx={74} cy={134} r={15} /><Circle cx={90} cy={118} r={16} /><Circle cx={112} cy={118} r={16} /><Circle cx={128} cy={134} r={15} /><Circle cx={66} cy={152} r={10} /><Circle cx={134} cy={152} r={10} /></G>
      <Path d="M80 158Q87 151 94 158M106 158Q113 151 120 158" stroke={DARK} strokeWidth={4} fill="none" strokeLinecap="round" /><Circle cx={78} cy={172} r={6} fill="#F08A8A" opacity={0.7} /><Circle cx={122} cy={172} r={6} fill="#F08A8A" opacity={0.7} />
      <Path d="M90 178Q100 190 110 178" stroke="#A83A4B" strokeWidth={4} fill="none" strokeLinecap="round" />
      <Path d="M56 196C26 226 34 258 64 268" stroke="#C9A25A" strokeWidth={7} fill="none" strokeLinecap="round" /><Path d="M56 196L64 268" stroke="#FFF3E2" strokeWidth={2} />
      <Path d="M58 232H138" stroke="#8A5A2B" strokeWidth={5} strokeLinecap="round" /><Path d="M150 248C128 232 134 214 144 214Q149 214 150 220Q151 214 156 214C166 214 172 232 150 248Z" fill="#E0344D" />
    </G>
  ),
  'petite-fille': (
    <G>
      <Circle cx={146} cy={82} r={18} fill={T.moon} opacity={0.9} /><Path d="M22 270V120H52V270ZM22 120L56 104V270H48V126Z" fill="#0F1A3A" /><Path d="M58 104V270" stroke="#7B5A36" strokeWidth={5} />
      <Path d="M46 270C44 206 70 196 102 196C134 196 160 206 158 270Z" fill="#B4272F" />
      <Path d="M52 176C46 104 78 84 102 76C126 84 158 104 152 176C148 204 132 214 102 214C72 214 56 204 52 176Z" fill="#D4353D" /><Path d="M66 166C64 122 84 108 102 104C120 108 140 122 138 166C134 190 122 200 102 200C82 200 70 190 66 166Z" fill="#7A1820" />
      <Path d="M72 160C72 126 132 126 132 160C132 186 118 198 102 198C86 198 72 186 72 160Z" fill="#F7D3B0" />
      <Path d="M72 156C76 128 104 126 104 138C104 126 128 128 132 156C124 142 112 140 102 144C92 140 80 142 72 156Z" fill="#6B3A1E" />
      <Circle cx={118} cy={164} r={7} fill="#fff" /><Circle cx={119} cy={165} r={4} fill={DARK} /><Path d="M96 184Q103 180 109 185" stroke="#A83A4B" strokeWidth={3.6} fill="none" strokeLinecap="round" />
      <Path d="M70 200Q66 176 74 156Q78 150 81 157L80 170L86 152Q90 146 93 153L90 171L97 158Q102 154 103 161L96 184Q92 202 84 208Z" fill="#F2C39B" stroke="#D59E74" strokeWidth={1.6} />
      <Path d="M126 236H146V262H126Z" fill="#FFF3E2" /><Path d="M136 210Q148 224 136 235Q124 224 136 210Z" fill="#FFC163" /><Path d="M136 219Q141 227 136 233Q131 227 136 219Z" fill="#FFF6D8" /><Path d="M118 262H154" stroke="#C9A25A" strokeWidth={6} strokeLinecap="round" />
    </G>
  ),
  garde: (
    <G>
      <Path d="M22 270V148H40V136H56V148H72V136H88V148H112V136H128V148H144V136H160V148H178V270Z" fill="#33424F" opacity={0.85} />
      <Path d="M164 70V270" stroke="#8A5A2B" strokeWidth={6} /><Path d="M164 40L176 74L164 86L152 74Z" fill="#E4EBF2" />
      <Path d="M44 270C44 216 68 204 98 204C130 204 152 216 152 270Z" fill="#8FA2B4" /><Path d="M66 206C50 210 42 224 42 240H74ZM130 206C146 210 154 224 154 240H122Z" fill="#B9C8D6" />
      <Path d="M68 150C66 104 130 104 128 150V176Q126 204 98 206Q70 204 68 176Z" fill="#C6D3DF" /><Path d="M98 112V206C74 204 68 190 68 176V150C68 124 82 112 98 112Z" fill="#DDE6EE" />
      <Path d="M74 150H122V162H74Z" fill={DARK} /><Circle cx={86} cy={156} r={3.4} fill="#FFD98A" /><Circle cx={110} cy={156} r={3.4} fill="#FFD98A" /><Path d="M98 162V204M84 178V190M91 178V194M105 178V194M112 178V190" stroke="#5F7386" strokeWidth={3} />
      <Path d="M98 112C84 78 60 74 48 92C66 88 76 100 82 118ZM98 112C102 84 92 62 70 58C80 72 84 92 88 114Z" fill="#B32C34" />
      <Path d="M58 196H128V226C128 252 108 264 93 272C78 264 58 252 58 226Z" fill="#24487A" stroke="#C9A25A" strokeWidth={5} /><Path d="M93 206L100 224L118 226L104 238L108 256L93 246L78 256L82 238L68 226L86 224Z" fill={T.moon} />
    </G>
  ),
};

/** Contour de la carte ; la fenêtre est un vrai trou, posé par-dessus l'image ou le personnage. */
const FRAME = `M17 2H183Q198 2 198 17V283Q198 298 183 298H17Q2 298 2 283V17Q2 2 17 2Z${WINDOW}`;

/** `figure` faux : une image fournie est placée entre le fond et le cadre. */
const RoleBack = memo(function RoleBack({ role, width, figure }: { role: RoleId; width: number; figure: boolean }) {
  const [top, bottom] = TINT[role];
  return (
    <Svg width={width} height={width * 1.5} viewBox="0 0 200 300" style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id={`vb-carte-${role}`} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={top} /><Stop offset="1" stopColor={bottom} /></LinearGradient>
        <ClipPath id={`vb-ogive-${role}`}><Path d={WINDOW} /></ClipPath>
      </Defs>
      <Path d={WINDOW} fill={`url(#vb-carte-${role})`} />
      {figure ? <G clipPath={`url(#vb-ogive-${role})`}>{FIGURES[role]}</G> : null}
    </Svg>
  );
});

const RoleFrame = memo(function RoleFrame({ width }: { width: number }) {
  return (
    <Svg width={width} height={width * 1.5} viewBox="0 0 200 300" style={StyleSheet.absoluteFill}>
      <Path d={FRAME} fillRule="evenodd" fill={T.parchment} stroke={T.ink} strokeWidth={4} />
      <Rect x={9} y={9} width={182} height={282} rx={10} fill="none" stroke={T.gold} strokeWidth={2.4} />
      <G fill={T.gold}><Path d="M14 14H44Q22 20 14 46ZM186 14H156Q178 20 186 46Z" /><Circle cx={30} cy={62} r={3} /><Circle cx={170} cy={62} r={3} /></G>
      <Path d={WINDOW} fill="none" stroke={T.ink} strokeWidth={5} /><Path d={WINDOW} fill="none" stroke={T.gold} strokeWidth={2} />
      <Path d="M8 254H192L184 272L192 290H8L16 272Z" fill={T.parchment} stroke={T.ink} strokeWidth={3} />
    </Svg>
  );
});

/** Carte complète, avec le nom lisible par les lecteurs d'écran. */
export function RoleCard({ role, width }: { role: RoleId; width: number }) {
  const r = ROLES[role];
  const [figure, setFigure] = useState(!hasImage(r.slot));
  return (
    <View style={{ width, height: width * 1.5 }} accessible accessibilityLabel={r.name}>
      <RoleBack role={role} width={width} figure={figure} />
      {figure ? null : <ArtSlot slot={r.slot} style={[styles.window, { top: width * 0.09, height: width * 1.25, left: width * 0.11, width: width * 0.78 }]} onFail={() => setFigure(true)}>{null}</ArtSlot>}
      <RoleFrame width={width} />
      <View style={[styles.plate, { height: width * 0.18, bottom: width * 0.055 }]}>
        <Txt numberOfLines={1} maxFontSizeMultiplier={1} style={[styles.name, { fontSize: fitFont(r.name.replace(/[ -]/g, 'x'), { width: width * 0.8, max: width * 0.15, min: 7, ratio: 0.52 }), lineHeight: width * 0.18 }]}>{r.name}</Txt>
      </View>
    </View>
  );
}

/** Dos de carte : la même lune pour tous, rien ne distingue les rôles. */
export const CardBack = memo(function CardBack({ width }: { width: number }) {
  return (
    <Svg width={width} height={width * 1.5} viewBox="0 0 200 300">
      <Defs><LinearGradient id="vb-dos" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#2B3A78" /><Stop offset="1" stopColor="#0F1738" /></LinearGradient></Defs>
      <Rect x={2} y={2} width={196} height={296} rx={15} fill="url(#vb-dos)" stroke={T.gold} strokeWidth={4} />
      <Rect x={13} y={13} width={174} height={274} rx={8} fill="none" stroke={T.gold} strokeWidth={1.8} strokeDasharray="1 7" strokeLinecap="round" />
      <G stroke={T.gold} strokeWidth={1.4} opacity={0.5} fill="none">{[0, 30, 60, 90, 120, 150].map((a) => <Path key={a} d="M100 40V260" transform={`rotate(${a} 100 150)`} />)}</G>
      <Circle cx={100} cy={150} r={58} fill="#141D42" stroke={T.gold} strokeWidth={3} />
      <Circle cx={100} cy={150} r={44} fill={T.moon} /><Circle cx={118} cy={142} r={40} fill="#141D42" />
      <Path d="M92 134Q102 126 112 134Q102 142 92 134ZM120 134Q130 126 140 134Q130 142 120 134Z" fill={T.ember} />
      <G fill={T.gold}>{[[100, 54], [100, 246], [36, 150], [164, 150]].map(([x, y]) => <Path key={`${x}${y}`} d={`M${x! - 9} ${y}L${x} ${y! - 13}L${x! + 9} ${y}L${x} ${y! + 13}Z`} />)}</G>
      <Path d="M22 22H60Q30 30 22 60ZM178 22H140Q170 30 178 60ZM22 278H60Q30 270 22 240ZM178 278H140Q170 270 178 240Z" fill={T.gold} opacity={0.8} />
    </Svg>
  );
});

const styles = StyleSheet.create({
  window: { position: 'absolute', pointerEvents: 'none' },
  plate: { position: 'absolute', left: 0, right: 0, alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: T.title, color: T.ink },
});
