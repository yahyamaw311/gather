import { createContext, useContext } from 'react';

/** Donne aux composants communs le son de touche du jeu en cours, sans qu'ils connaissent ce jeu. */
export const TapSoundContext = createContext<(name?: string) => void>(() => undefined);

export function useTapSound(): (name?: string) => void {
  return useContext(TapSoundContext);
}
