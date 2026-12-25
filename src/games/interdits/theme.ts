import { Bangers_400Regular } from '@expo-google-fonts/bangers/400Regular';
import { ComicNeue_700Bold } from '@expo-google-fonts/comic-neue/700Bold';

export const fonts = { Bangers_400Regular, ComicNeue_700Bold };

export const T = {
  paper: '#FFFDF2',
  ink: '#111111',
  yellow: '#FFE100',
  cyan: '#00AEEF',
  pink: '#EC008C',
  red: '#ED1C24',
  green: '#1FA64A',
  title: 'Bangers_400Regular',
  text: 'ComicNeue_700Bold',
} as const;

/** Une onomatopée et une couleur par équipe. */
export const TEAMS = [
  { name: 'POW', color: T.cyan, text: T.ink },
  { name: 'VLAN', color: '#D6007F', text: '#FFFFFF' },
  { name: 'ZAP', color: T.yellow, text: T.ink },
  { name: 'BOUM', color: '#D3141C', text: '#FFFFFF' },
] as const;
