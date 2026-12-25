import { Asset } from 'expo-asset';
import { Image } from 'expo-image';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { IMAGE_SLOTS, imageFor, type ImageSlot } from '@/assets/images';
import type { ArtStyle } from '@/assets/images-par-style';
import { useSettings } from '../settings/store';

interface ArtSlotProps {
  slot: ImageSlot;
  /** Illustration dessinée en SVG, affichée tant qu'aucune image n'est fournie ou si elle échoue. */
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  fit?: 'cover' | 'contain';
  /** Agrandit l'image autour du centre du cadre, pour un sujet détouré entouré de vide. Le dessin de secours ne bouge pas. */
  zoom?: number;
  onFail?: () => void;
  /** Style imposé, pour l'aperçu des réglages. Sinon, celui que les joueurs ont choisi. */
  artStyle?: ArtStyle;
}

export function ArtSlot({ slot, children, style, fit = 'cover', zoom = 1, onFail, artStyle }: ArtSlotProps) {
  const chosen = useSettings((s) => s.artStyle);
  // L'image en échec, et non un simple « vrai » : l'autre style garde sa chance après un changement.
  const [failed, setFailed] = useState<number | null>(null);
  // Un jeu ajouté sans emplacement déclaré garde son illustration.
  const source = imageFor(slot, artStyle ?? chosen);
  return (
    <View style={[styles.slot, style]}>
      {source !== null && source !== failed ? (
        <Image
          source={source}
          style={zoom === 1 ? StyleSheet.absoluteFill : { position: 'absolute', left: `${(1 - zoom) * 50}%`, top: `${(1 - zoom) * 50}%`, width: `${zoom * 100}%`, height: `${zoom * 100}%` }}
          contentFit={fit}
          transition={150}
          onError={() => {
            setFailed(source);
            onFail?.();
          }}
        />
      ) : (
        children
      )}
    </View>
  );
}

const styles = StyleSheet.create({ slot: { pointerEvents: 'none' } });

/** Copie les images du style choisi en local : aucun écran n'attend le réseau ensuite. */
export async function prefetchArt(style: ArtStyle): Promise<void> {
  const sources = IMAGE_SLOTS.map((slot) => imageFor(slot, style)).filter((s) => s !== null);
  await Promise.allSettled(sources.map((s) => Asset.fromModule(s).downloadAsync()));
}
