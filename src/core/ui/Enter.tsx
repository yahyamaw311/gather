import type { ComponentProps } from 'react';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { useReduced } from './motion';

/**
 * Vue qui entre ou sort avec une animation, sauf si les animations sont réduites : elle apparaît alors tout de suite.
 * Ne jamais poser `entering` sur un `Animated.View` : quand Android supprime les animations, une vue ajoutée
 * en cours de partie reste invisible avec Reanimated 4.7. Un mot secret ne s'affichait pas.
 * Le réglage du téléphone compte donc même si le joueur a réactivé les animations dans Gather.
 */
export function Enter({ entering, exiting, ...rest }: ComponentProps<typeof Animated.View>) {
  const system = useReducedMotion();
  const own = useReduced();
  const reduced = system || own;
  return <Animated.View {...rest} entering={reduced ? undefined : entering} exiting={reduced ? undefined : exiting} />;
}
