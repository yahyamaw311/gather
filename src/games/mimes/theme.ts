import { Limelight_400Regular } from '@expo-google-fonts/limelight/400Regular';
import { Lora_700Bold } from '@expo-google-fonts/lora/700Bold';

export const fonts = { Limelight_400Regular, Lora_700Bold };

export const T = {
  velvet: '#A3142B',
  velvetDark: '#6E0A1B',
  gold: '#E0A93B',
  goldDark: '#8F6414',
  cream: '#FFF3DC',
  boards: '#8A5A33',
  night: '#1C2A4A',
  ink: '#2B1116',
  title: 'Limelight_400Regular',
  text: 'Lora_700Bold',
} as const;

/** Les équipes portent le nom d'un coin du théâtre. */
export const TEAMS = [
  { name: 'Jardin', color: '#2F6B4F' },
  { name: 'Cour', color: '#27407A' },
  { name: 'Balcon', color: '#7A3B78' },
  { name: 'Coulisses', color: '#8A4A12' },
] as const;
