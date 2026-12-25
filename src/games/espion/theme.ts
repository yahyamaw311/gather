import { B612Mono_400Regular } from '@expo-google-fonts/b612-mono/400Regular';
import { B612Mono_700Bold } from '@expo-google-fonts/b612-mono/700Bold';
import { JosefinSans_600SemiBold } from '@expo-google-fonts/josefin-sans/600SemiBold';
import { JosefinSans_700Bold } from '@expo-google-fonts/josefin-sans/700Bold';

export const fonts = { JosefinSans_700Bold, JosefinSans_600SemiBold, B612Mono_400Regular, B612Mono_700Bold };

export const T = {
  sea: '#BFE0DC',
  seaDeep: '#9CCBC7',
  navy: '#12314F',
  ink: '#0D2338',
  sand: '#F4DFB4',
  paper: '#FFF8E6',
  coral: '#E8603C',
  coralDark: '#B8401F',
  forest: '#2F7A6A',
  gold: '#D7A33E',
  soft: '#4C6278',
  title: 'JosefinSans_700Bold',
  text: 'JosefinSans_600SemiBold',
  mono: 'B612Mono_400Regular',
  monoBold: 'B612Mono_700Bold',
} as const;
