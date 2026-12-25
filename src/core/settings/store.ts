import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { ArtStyle } from '@/assets/images-par-style';

export interface Settings {
  music: boolean;
  effects: boolean;
  haptics: boolean;
  narrator: boolean;
  /** Identifiant de la voix choisie, ou null pour la meilleure voix française disponible. */
  voiceId: string | null;
  /** null = suivre le réglage du téléphone. */
  reducedMotion: boolean | null;
  /** Style des images de tous les jeux. */
  artStyle: ArtStyle;
}

interface SettingsState extends Settings {
  favorites: string[];
  set: (patch: Partial<Settings>) => void;
  toggleFavorite: (gameId: string) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      music: true,
      effects: true,
      haptics: true,
      narrator: true,
      voiceId: null,
      reducedMotion: null,
      artStyle: 'pellicule',
      favorites: [],
      set: (patch) => set(patch),
      toggleFavorite: (gameId) =>
        set(({ favorites }) => ({
          favorites: favorites.includes(gameId) ? favorites.filter((g) => g !== gameId) : [...favorites, gameId],
        })),
    }),
    { name: 'gather/settings', version: 1, storage: createJSONStorage(() => AsyncStorage) },
  ),
);
