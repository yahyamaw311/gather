import { Image } from 'expo-image';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { IMAGES, type ImageSlot } from '@/assets/images';

interface ArtSlotProps {
  slot: ImageSlot;
  /** Illustration dessinée en SVG, affichée tant qu'aucune image n'est fournie ou si elle échoue. */
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  fit?: 'cover' | 'contain';
  onFail?: () => void;
}

export function ArtSlot({ slot, children, style, fit = 'cover', onFail }: ArtSlotProps) {
  const [failed, setFailed] = useState(false);
  // Un jeu ajouté sans emplacement déclaré garde son illustration.
  const source = IMAGES[slot] ?? null;
  return (
    <View style={style}>
      {source !== null && !failed ? (
        <Image
          source={source}
          style={StyleSheet.absoluteFill}
          contentFit={fit}
          transition={150}
          onError={() => {
            setFailed(true);
            onFail?.();
          }}
        />
      ) : (
        children
      )}
    </View>
  );
}
