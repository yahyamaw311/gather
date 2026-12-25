import { createContext, useContext } from 'react';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LaunchApi {
  /** Agrandit la carte en plein écran, puis ouvre le jeu. */
  open: (gameId: string, from: Rect | null) => void;
  /** Appelé par le jeu quand son premier écran est prêt. */
  arrived: () => void;
  /** Replie le jeu dans sa carte et revient au hub. */
  close: () => void;
}

export const LaunchContext = createContext<LaunchApi>({
  open: () => undefined,
  arrived: () => undefined,
  close: () => undefined,
});

export function useLaunch(): LaunchApi {
  return useContext(LaunchContext);
}
