import { memo } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

/** Pictogrammes au trait, dans une boîte de 24. */
const PATHS = {
  gear: 'M12 8.7a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6ZM12 5.2a6.8 6.8 0 1 0 0 13.6 6.8 6.8 0 0 0 0-13.6ZM12 2.4v2.8M12 18.8v2.8M2.4 12h2.8M18.8 12h2.8M5.2 5.2l2 2M16.8 16.8l2 2M18.8 5.2l-2 2M7.2 16.8l-2 2',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.5 15.5 20.5 20.5',
  heart: 'M12 20.5C5 15.5 3 12 3 8.7 3 6 5 4 7.5 4 9.5 4 11 5 12 6.7 13 5 14.5 4 16.5 4 19 4 21 6 21 8.7c0 3.3-2 6.8-9 11.8Z',
  close: 'M5.5 5.5 18.5 18.5M18.5 5.5 5.5 18.5',
  back: 'M14.5 5 7.5 12l7 7',
  forward: 'M9.5 5l7 7-7 7',
  up: 'M5 14.5l7-7 7 7',
  down: 'M5 9.5l7 7 7-7',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  check: 'M4.5 12.5 10 18 19.5 6.5',
  trash: 'M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10.5 11v5.5M13.5 11v5.5',
  play: 'M8 5v14l11-7Z',
  pause: 'M8 5v14M16 5v14',
  help: 'M8.8 9.2C8.8 7 10.2 5.7 12.2 5.7s3.4 1.2 3.4 3c0 2.6-3.4 2.8-3.4 5.3M12.2 18.2v.1',
  people: 'M9 5.2a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6ZM2.8 19.2c.4-3.6 3-5.2 6.2-5.2s5.8 1.6 6.2 5.2M16 5.6a3 3 0 0 1 0 5.8M17.5 14.2c2.2.5 3.5 2.1 3.8 4.8',
  clock: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM12 7.5V12l3 2.2',
  dice: 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM8.5 8.5v.01M15.5 8.5v.01M12 12v.01M8.5 15.5v.01M15.5 15.5v.01',
  shuffle: 'M3.5 7h3.5l9 10h4M3.5 17H7l2.8-3.1M13.2 10.1 16 7h4M17.5 4.5 20 7l-2.5 2.5M17.5 14.5 20 17l-2.5 2.5',
  replay: 'M5 5v5h5M5.5 10A7.5 7.5 0 1 1 4.5 14',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6Z',
  pencil: 'M4.5 19.5l1-4.5L16 4.5l3.5 3.5L9 18.5Z',
  music: 'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  bell: 'M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15ZM10 20.5h4',
  vibrate: 'M8.5 4.5h7v15h-7ZM5 8v8M2.5 10v4M19 8v8M21.5 10v4',
  voice: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.7 7.7 0 0 1 0 11',
  motion: 'M3 8h11M6 12h14M3 16h9',
} as const;

export type IconName = keyof typeof PATHS;

interface IconProps {
  name: IconName;
  size?: number;
  color: string;
  weight?: number;
  fill?: string;
}

export const Icon = memo(function Icon({ name, size = 24, color, weight = 2.2, fill = 'none' }: IconProps) {
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d={PATHS[name]} stroke={color} strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" fill={fill} />
      </Svg>
    </View>
  );
});
