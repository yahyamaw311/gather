import { Platform, useWindowDimensions, type ScaledSize } from 'react-native';
import { useSafeAreaFrame } from 'react-native-safe-area-context';

/**
 * Taille réelle de l'écran, d'un bord à l'autre. Sur Android, `useWindowDimensions` retranche les barres du
 * système : les décors s'arrêtaient avant le bas. Le web garde la fenêtre, le cadre y vaut zéro.
 */
export function useScreen(): Pick<ScaledSize, 'width' | 'height'> {
  const window = useWindowDimensions();
  const frame = useSafeAreaFrame();
  return Platform.OS === 'web' || frame.width === 0 ? window : frame;
}
