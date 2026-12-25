import { memo } from 'react';
import { View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G } from 'react-native-svg';

import { AVATAR_ART } from './avatars';
import type { AvatarId } from './types';

interface AvatarProps {
  avatar: AvatarId;
  color: string;
  size: number;
  /** `disc` : médaillon rond ; `bare` : personnage sans fond, pour les décors. */
  shape?: 'disc' | 'bare';
}

export const Avatar = memo(function Avatar({ avatar, color, size, shape = 'disc' }: AvatarProps) {
  const clip = `avatar-${avatar}`;
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
      {shape === 'disc' ? (
        <G>
          <Defs>
            <ClipPath id={clip}>
              <Circle cx={50} cy={50} r={50} />
            </ClipPath>
          </Defs>
          <Circle cx={50} cy={50} r={50} fill={color} />
          <Circle cx={50} cy={50} r={50} fill="#fff" opacity={0.16} />
          <G clipPath={`url(#${clip})`}>
            <G transform="translate(9 11) scale(0.82)">{AVATAR_ART[avatar] ?? AVATAR_ART.renard}</G>
          </G>
        </G>
      ) : (
        AVATAR_ART[avatar] ?? AVATAR_ART.renard
      )}
      </Svg>
    </View>
  );
});
