import { memo, type ReactNode } from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import type { AvatarId } from './types';

const INK = '#22201F';

const Eyes = memo(function Eyes({ y = 52, gap = 15, r = 4.6, color = INK }: { y?: number; gap?: number; r?: number; color?: string }) {
  return (
    <G>
      <Circle cx={50 - gap} cy={y} r={r} fill={color} />
      <Circle cx={50 + gap} cy={y} r={r} fill={color} />
      <Circle cx={50 - gap + r * 0.35} cy={y - r * 0.4} r={r * 0.33} fill="#fff" />
      <Circle cx={50 + gap + r * 0.35} cy={y - r * 0.4} r={r * 0.33} fill="#fff" />
    </G>
  );
});

function Smile({ y = 66, w = 7, color = INK, sw = 2.6 }: { y?: number; w?: number; color?: string; sw?: number }) {
  return <Path d={`M${50 - w} ${y}Q50 ${y + w * 0.9} ${50 + w} ${y}`} stroke={color} strokeWidth={sw} strokeLinecap="round" fill="none" />;
}

/** Portraits dessinés dans une boîte de 100 × 100 ; le disque de fond prend la couleur du joueur. */
export const AVATAR_ART: Record<AvatarId, ReactNode> = {
  renard: (
    <G>
      <Path d="M22 46L20 16L42 32ZM78 46L80 16L58 32Z" fill="#D9601F" />
      <Path d="M25 36L24.5 23L35 31ZM75 36L75.5 23L65 31Z" fill="#3A221A" />
      <Path d="M50 28C70 28 82 40 82 54C82 66 66 84 50 86C34 84 18 66 18 54C18 40 30 28 50 28Z" fill="#F0772B" />
      <Path d="M18 55C28 54 40 60 50 80C60 60 72 54 82 55C81 68 66 84 50 86C34 84 19 68 18 55Z" fill="#FFF3E4" />
      <Eyes y={52} gap={16} />
      <Path d="M43.5 75H56.5L50 82Z" fill={INK} strokeLinejoin="round" stroke={INK} strokeWidth={2} />
    </G>
  ),
  hibou: (
    <G>
      <Path d="M22 24L38 32H62L78 24L80 56C80 76 66 88 50 88C34 88 20 76 20 56Z" fill="#8A5A3A" />
      <Path d="M34 62C34 76 42 84 50 84C58 84 66 76 66 62Z" fill="#E9CDA3" />
      <Path d="M40 70l4 4 4-4M52 70l4 4 4-4M46 77l4 4 4-4" stroke="#8A5A3A" strokeWidth={2} fill="none" strokeLinecap="round" />
      <Circle cx={36} cy={48} r={14} fill="#FFF6E2" />
      <Circle cx={64} cy={48} r={14} fill="#FFF6E2" />
      <Circle cx={36} cy={48} r={9} fill="#F5B82E" />
      <Circle cx={64} cy={48} r={9} fill="#F5B82E" />
      <Eyes y={48} gap={14} r={5.4} />
      <Path d="M50 52L56 60L50 68L44 60Z" fill="#E07B2A" />
    </G>
  ),
  ours: (
    <G>
      <Circle cx={26} cy={32} r={12} fill="#6D4327" />
      <Circle cx={74} cy={32} r={12} fill="#6D4327" />
      <Circle cx={26} cy={32} r={6} fill="#D9A878" />
      <Circle cx={74} cy={32} r={6} fill="#D9A878" />
      <Ellipse cx={50} cy={56} rx={33} ry={31} fill="#835332" />
      <Ellipse cx={50} cy={68} rx={17} ry={13.5} fill="#E3BD93" />
      <Ellipse cx={50} cy={62} rx={6.5} ry={4.6} fill={INK} />
      <Path d="M50 66V71" stroke={INK} strokeWidth={2.4} />
      <Smile y={71} w={6} />
      <Eyes y={50} gap={16} />
    </G>
  ),
  chat: (
    <G>
      <Path d="M20 50L21 16L44 32ZM80 50L79 16L56 32Z" fill="#4A4B57" />
      <Path d="M26 38L26.5 24L37 32ZM74 38L73.5 24L63 32Z" fill="#F29BB0" />
      <Ellipse cx={50} cy={56} rx={33} ry={30} fill="#5B5D6C" />
      <Path d="M50 27V38M41 29L43 38M59 29L57 38" stroke="#34353F" strokeWidth={3.4} strokeLinecap="round" />
      <Ellipse cx={34} cy={53} rx={8} ry={8.5} fill="#D7F27C" />
      <Ellipse cx={66} cy={53} rx={8} ry={8.5} fill="#D7F27C" />
      <Ellipse cx={34} cy={53} rx={2.7} ry={7} fill={INK} />
      <Ellipse cx={66} cy={53} rx={2.7} ry={7} fill={INK} />
      <Path d="M46 64H54L50 69Z" fill="#F29BB0" stroke="#F29BB0" strokeWidth={2} strokeLinejoin="round" />
      <Path d="M50 70Q45 77 40 72M50 70Q55 77 60 72" stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <Path d="M14 62L30 65M14 71L30 70M86 62L70 65M86 71L70 70" stroke="#F1F1F4" strokeWidth={1.8} strokeLinecap="round" />
    </G>
  ),
  grenouille: (
    <G>
      <Circle cx={32} cy={34} r={15} fill="#4FA53A" />
      <Circle cx={68} cy={34} r={15} fill="#4FA53A" />
      <Ellipse cx={50} cy={60} rx={36} ry={27} fill="#62BD48" />
      <Ellipse cx={50} cy={72} rx={26} ry={14} fill="#CDEB9C" />
      <Circle cx={32} cy={33} r={10} fill="#FFFDEB" />
      <Circle cx={68} cy={33} r={10} fill="#FFFDEB" />
      <Eyes y={34} gap={18} r={5.4} />
      <Path d="M24 60Q50 82 76 60" stroke="#25541A" strokeWidth={3.2} fill="none" strokeLinecap="round" />
      <Circle cx={22} cy={56} r={4.5} fill="#F58E7B" opacity={0.7} />
      <Circle cx={78} cy={56} r={4.5} fill="#F58E7B" opacity={0.7} />
      <Path d="M46 50v2M54 50v2" stroke="#25541A" strokeWidth={2.6} strokeLinecap="round" />
    </G>
  ),
  panda: (
    <G>
      <Circle cx={24} cy={30} r={12.5} fill={INK} />
      <Circle cx={76} cy={30} r={12.5} fill={INK} />
      <Ellipse cx={50} cy={55} rx={34} ry={31} fill="#FBF7F0" />
      <Ellipse cx={34} cy={52} rx={10} ry={12} fill={INK} transform="rotate(24 34 52)" />
      <Ellipse cx={66} cy={52} rx={10} ry={12} fill={INK} transform="rotate(-24 66 52)" />
      <Circle cx={35.5} cy={51} r={4.2} fill="#fff" />
      <Circle cx={64.5} cy={51} r={4.2} fill="#fff" />
      <Circle cx={36} cy={51.5} r={2.2} fill={INK} />
      <Circle cx={64} cy={51.5} r={2.2} fill={INK} />
      <Ellipse cx={50} cy={64} rx={5.6} ry={3.8} fill={INK} />
      <Smile y={70} w={6} />
    </G>
  ),
  lapin: (
    <G>
      <Path d="M30 44C20 22 24 6 32 6C41 6 44 24 43 40ZM70 44C80 22 76 6 68 6C59 6 56 24 57 40Z" fill="#EFE7DD" />
      <Path d="M33 38C27 22 29 13 32.5 13C37 13 38 26 38 37ZM67 38C73 22 71 13 67.5 13C63 13 62 26 62 37Z" fill="#F5A9B8" />
      <Ellipse cx={50} cy={61} rx={29} ry={26} fill="#FBF6EF" />
      <Eyes y={57} gap={13} />
      <Path d="M46 66H54L50 70Z" fill="#EC6F8B" stroke="#EC6F8B" strokeWidth={2} strokeLinejoin="round" />
      <Path d="M45.5 74H54.5V80Q50 83 45.5 80Z" fill="#fff" stroke="#C9BDB0" strokeWidth={1.4} />
      <Path d="M50 74V81" stroke="#C9BDB0" strokeWidth={1.4} />
      <Circle cx={30} cy={67} r={5} fill="#F9C3CC" />
      <Circle cx={70} cy={67} r={5} fill="#F9C3CC" />
    </G>
  ),
  pieuvre: (
    <G>
      <Path d="M20 72C16 84 26 90 30 80C32 92 43 92 44 80C46 93 56 93 57 80C59 92 69 91 70 80C74 90 84 84 80 72L74 58H26Z" fill="#7C2F8E" />
      <Path d="M50 14C71 14 80 30 80 48C80 64 74 74 50 74C26 74 20 64 20 48C20 30 29 14 50 14Z" fill="#9C45AE" />
      <Ellipse cx={37} cy={27} rx={8} ry={5} fill="#C681D4" transform="rotate(-28 37 27)" />
      <Circle cx={36} cy={48} r={9.5} fill="#fff" />
      <Circle cx={64} cy={48} r={9.5} fill="#fff" />
      <Eyes y={49} gap={13} r={5} />
      <Circle cx={50} cy={64} r={4.2} fill="#4B1758" />
    </G>
  ),
  requin: (
    <G>
      <Path d="M50 6C56 14 60 22 60 30H40C40 22 44 14 50 6Z" fill="#4E7186" />
      <Path d="M50 22C72 22 84 40 84 58C84 76 70 86 50 86C30 86 16 76 16 58C16 40 28 22 50 22Z" fill="#6B93A9" />
      <Path d="M20 64C30 56 70 56 80 64C78 78 66 86 50 86C34 86 22 78 20 64Z" fill="#EEF5F7" />
      <Eyes y={47} gap={20} r={4.4} />
      <Path d="M26 63Q50 76 74 63Q66 80 50 80Q34 80 26 63Z" fill="#7E1E2B" />
      <Path d="M29 65L33 71L37 67.5L41 73L45.5 69L50 74L54.5 69L59 73L63 67.5L67 71L71 65Q50 73 29 65Z" fill="#fff" />
      <Path d="M24 50v7M28 51v6M76 50v7M72 51v6" stroke="#44687C" strokeWidth={0} />
    </G>
  ),
  toucan: (
    <G>
      <Path d="M44 14C64 14 74 30 74 52C74 76 62 90 44 90C28 90 18 76 18 52C18 30 26 14 44 14Z" fill="#23232B" />
      <Path d="M42 40C56 40 62 50 62 62C62 78 54 88 42 88C31 88 25 78 25 62C25 48 31 40 42 40Z" fill="#FFF4DA" />
      <Path d="M52 36C74 26 94 36 94 54C94 62 88 66 84 62C78 56 66 56 52 58Z" fill="#F7941E" />
      <Path d="M52 48C70 44 84 48 90 62C87 66 84 62 82 60C74 55 64 56 52 58Z" fill="#E4572E" />
      <Path d="M84 35C92 40 95 48 93 57C90 50 86 44 78 41Z" fill={INK} />
      <Circle cx={42} cy={38} r={10} fill="#39B6C9" />
      <Circle cx={42} cy={38} r={5.5} fill={INK} />
      <Circle cx={44} cy={36} r={1.9} fill="#fff" />
    </G>
  ),
  herisson: (
    <G>
      <Path d="M50 8L56 18L66 11L68 23L80 20L78 33L90 35L83 46L92 55L82 62L86 74H14L18 62L8 55L17 46L10 35L22 33L20 20L32 23L34 11L44 18Z" fill="#6B4A35" />
      <Path d="M50 34C68 34 78 46 78 60C78 76 66 88 50 88C34 88 22 76 22 60C22 46 32 34 50 34Z" fill="#F2D9B8" />
      <Path d="M28 50C32 38 42 40 50 46C58 40 68 38 72 50C66 34 34 34 28 50Z" fill="#6B4A35" />
      <Eyes y={59} gap={13} />
      <Circle cx={50} cy={70} r={5.5} fill={INK} />
      <Smile y={77} w={5} />
      <Circle cx={32} cy={70} r={4.5} fill="#EFA98C" />
      <Circle cx={68} cy={70} r={4.5} fill="#EFA98C" />
    </G>
  ),
  robot: (
    <G>
      <Path d="M50 24V13" stroke="#54646E" strokeWidth={4} />
      <Circle cx={50} cy={11} r={5.5} fill="#F2542D" />
      <Rect x={12} y={46} width={10} height={20} rx={4} fill="#54646E" />
      <Rect x={78} y={46} width={10} height={20} rx={4} fill="#54646E" />
      <Rect x={20} y={24} width={60} height={60} rx={13} fill="#C6D3DA" />
      <Rect x={27} y={36} width={46} height={26} rx={10} fill="#1F2F38" />
      <Circle cx={39} cy={49} r={6} fill="#57E8E0" />
      <Circle cx={61} cy={49} r={6} fill="#57E8E0" />
      <Path d="M36 72H64" stroke="#54646E" strokeWidth={7} strokeLinecap="round" />
      <Path d="M43 69V75M50 69V75M57 69V75" stroke="#C6D3DA" strokeWidth={2} />
    </G>
  ),
  fantome: (
    <G>
      <Path d="M50 14C70 14 79 30 79 50V84L69 76L60 86L50 77L40 86L31 76L21 84V50C21 30 30 14 50 14Z" fill="#F6F8FF" />
      <Path d="M64 20C74 27 79 38 79 50V84L69 76L66 79C70 60 71 38 64 20Z" fill="#D5DDF3" />
      <Ellipse cx={39} cy={46} rx={5.5} ry={8} fill={INK} />
      <Ellipse cx={61} cy={46} rx={5.5} ry={8} fill={INK} />
      <Circle cx={41} cy={43} r={2} fill="#fff" />
      <Circle cx={63} cy={43} r={2} fill="#fff" />
      <Ellipse cx={50} cy={62} rx={5.5} ry={6.5} fill={INK} />
      <Circle cx={29} cy={57} r={4.5} fill="#F9B9C6" />
      <Circle cx={71} cy={57} r={4.5} fill="#F9B9C6" />
    </G>
  ),
  dino: (
    <G>
      <Path d="M50 6L56 18H44ZM30 13L40 20L30 27ZM70 13L70 27L60 20ZM17 28L28 32L20 40ZM83 28L80 40L72 32Z" fill="#F5B82E" />
      <Path d="M50 16C70 16 80 30 80 46C80 52 84 58 84 66C84 80 68 88 50 88C32 88 16 80 16 66C16 58 20 52 20 46C20 30 30 16 50 16Z" fill="#2E9E86" />
      <Path d="M22 66C30 58 70 58 78 66C78 78 66 84 50 84C34 84 22 78 22 66Z" fill="#A9E5CF" />
      <Eyes y={44} gap={17} r={5.4} />
      <Circle cx={43} cy={62} r={2} fill="#1B5E50" />
      <Circle cx={57} cy={62} r={2} fill="#1B5E50" />
      <Path d="M32 71Q50 80 68 71" stroke="#1B5E50" strokeWidth={2.8} fill="none" strokeLinecap="round" />
      <Path d="M39 73.5L41.5 78L44.5 75ZM55.5 75L58.5 78L61 73.5Z" fill="#fff" />
    </G>
  ),
  lion: (
    <G>
      <Path d="M50 6L60 13L72 11L77 22L88 28L86 40L94 50L86 60L88 72L77 78L72 89L60 87L50 94L40 87L28 89L23 78L12 72L14 60L6 50L14 40L12 28L23 22L28 11L40 13Z" fill="#B4541D" />
      <Circle cx={50} cy={51} r={29} fill="#F6B94A" />
      <Ellipse cx={50} cy={64} rx={15} ry={11} fill="#FFE9C2" />
      <Eyes y={47} gap={13} />
      <Path d="M43 57H57L50 64Z" fill="#7A2F16" stroke="#7A2F16" strokeWidth={2} strokeLinejoin="round" />
      <Path d="M50 64V67" stroke="#7A2F16" strokeWidth={2.2} />
      <Smile y={67} w={6} color="#7A2F16" />
      <Path d="M24 62L34 63M24 69L34 67M76 62L66 63M76 69L66 67" stroke="#B4541D" strokeWidth={1.8} strokeLinecap="round" />
    </G>
  ),
  extra: (
    <G>
      <Path d="M34 24C28 14 24 12 20 12M66 24C72 14 76 12 80 12" stroke="#5FA02B" strokeWidth={3.6} fill="none" strokeLinecap="round" />
      <Circle cx={19} cy={12} r={5.5} fill="#F5E663" />
      <Circle cx={81} cy={12} r={5.5} fill="#F5E663" />
      <Path d="M50 18C74 18 86 34 84 50C82 70 64 88 50 88C36 88 18 70 16 50C14 34 26 18 50 18Z" fill="#8FD14F" />
      <Ellipse cx={34} cy={50} rx={11} ry={14} fill={INK} transform="rotate(-18 34 50)" />
      <Ellipse cx={66} cy={50} rx={11} ry={14} fill={INK} transform="rotate(18 66 50)" />
      <Circle cx={38} cy={44} r={3.6} fill="#fff" />
      <Circle cx={70} cy={44} r={3.6} fill="#fff" />
      <Smile y={73} w={6} color="#33661A" />
    </G>
  ),
};
